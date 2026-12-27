
const OpenAI = require("openai");
const mongoose = require("mongoose");
const fs = require("fs/promises");
const path = require("path");
const Painting = require("../models/Painting");

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const prompts = {
    describe: "Describe this painting. Explain what is depicted, its composition, atmosphere, and notable visual details.",
    style: "Explain the artistic style of this painting. Discuss its visual characteristics, techniques, and relevant art movements.",
    notice: "What should someone pay attention to when looking at this painting? Highlight important visual details and explain why they matter.",
    symbolism: "Explain the possible symbolism and meanings in this painting. Distinguish well-established interpretations from speculation.",
};

const requestLimits = new Map();
const DAILY_LIMIT = 10;
const LIMIT_WINDOW = 24 * 60 * 60 * 1000;

async function getImageInput(imageUrl) {
    if (!imageUrl) return null;

    try {
        // Locally hosted paintings need to be sent as image data.
        if (imageUrl.startsWith("/paintings/") ||
            imageUrl.startsWith("paintings/") ||
            imageUrl.includes("localhost:5000/paintings/")) {

            const filename = path.basename(
                new URL(imageUrl, "http://localhost:5000").pathname
            );

            const imagePath = path.resolve(
                __dirname,
                "../../frontend/public/paintings",
                filename
            );

            const imageBuffer = await fs.readFile(imagePath);
            const extension = path.extname(filename).toLowerCase();

            const mimeTypes = {
                ".jpg": "image/jpeg",
                ".jpeg": "image/jpeg",
                ".png": "image/png",
                ".webp": "image/webp",
                ".gif": "image/gif",
            };

            const mimeType = mimeTypes[extension];

            if (!mimeType) return null;

            return `data:${mimeType};base64,${imageBuffer.toString("base64")}`;
        }

        // Externally hosted images can be passed by URL.
        if (imageUrl.startsWith("https://")) {
            return imageUrl;
        }

        return null;
    } catch (error) {
        console.error("Could not load painting image:", error.message);
        return null;
    }
}

function checkRateLimit(req, res) {
    const ip = req.ip;
    const now = Date.now();
    const previous = requestLimits.get(ip);

    if (!previous || now - previous.startedAt >= LIMIT_WINDOW) {
        requestLimits.set(ip, {
            startedAt: now,
            count: 1,
        });
        return true;
    }

    if (previous.count >= DAILY_LIMIT) {
        res.status(429).json({
            message: "Daily AI request limit reached. Please try again tomorrow.",
        });
        return false;
    }

    previous.count += 1;
    return true;
}

exports.askAI = async (req, res) => {
    try {
        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({
                message: "AI service is not configured.",
            });
        }

        const { paintingId, promptId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(paintingId)) {
            return res.status(400).json({
                message: "Invalid painting ID.",
            });
        }

        if (!prompts[promptId]) {
            return res.status(400).json({
                message: "Invalid AI prompt.",
            });
        }

        if (!checkRateLimit(req, res)) return;

        const painting = await Painting.findById(paintingId);

        if (!painting) {
            return res.status(404).json({
                message: "Painting not found.",
            });
        }

        const imageInput = await getImageInput(painting.imageUrls?.[0]);

        const paintingInfo = [
            `Title: ${painting.title || "Unknown"}`,
            `Artist: ${painting.artist || "Unknown"}`,
            `Year: ${painting.year || "Unknown"}`,
            `Medium: ${painting.medium || "Unknown"}`,
            `Description: ${painting.description || "No description available."}`,
            `Tags: ${painting.tags?.join(", ") || "None"}`,
        ].join("\n");

        const content = [
            {
                type: "input_text",
                text: `${prompts[promptId]}

Painting information:
${paintingInfo}

Give an informative, engaging, accessible answer for someone exploring art.
Use clear paragraphs. Avoid inventing historical facts or presenting uncertain interpretations as facts.
Keep the answer around 150-250 words.`,
            },
        ];

        if (imageInput) {
            content.push({
                type: "input_image",
                image_url: imageInput,
                detail: "auto",
            });
        }

        const response = await openai.responses.create({
            model: "gpt-6-luna",
            input: [
                {
                    role: "user",
                    content,
                },
            ],
            max_output_tokens: 500,
            store: false,
        });

        return res.json({
            answer: response.output_text,
        });
    } catch (error) {
        console.error("AI assistant error:", error);

        return res.status(500).json({
            message: "The AI assistant could not generate a response. Please try again.",
        });
    }
};
