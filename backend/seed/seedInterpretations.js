
const mongoose = require("mongoose");
require("dotenv").config();

const Painting = require("../models/Painting");
const User = require("../models/User");
const Interpretation = require("../models/Interpretation");
const paintingDescriptions = require("../data/paintingDescriptions.json");

const createInterpretations = (painting) => {
    const description = paintingDescriptions[painting.title] || "";
    const tags = painting.tags || [];
    const themes = tags.slice(0, 3).join(", ") || "human experience";
    const shortDescription =
        description.length > 350
            ? `${description.slice(0, 347).trim()}...`
            : description;

    return [
        `What stands out to me in ${painting.title} is how it brings together ${themes}. Rather than seeing these elements separately, I think they work together to create a larger message. ${shortDescription}`,

        `I find the emotional atmosphere of this painting particularly interesting. The subject matter and the themes of ${themes} make me wonder what the artist wanted viewers to feel when encountering this work. For me, it creates a sense of reflection that goes beyond what is immediately visible.`,

        `One possible interpretation is that this painting explores the relationship between the individual and the world around them. Its themes of ${themes} seem to invite us to think about broader questions of human experience, rather than simply focusing on the scene itself.`,

        `I think the historical and artistic context is essential to understanding this work. Created by ${painting.artist} in ${painting.year}, it reflects artistic interests and ideas associated with its period. I particularly enjoy how those ideas come through in its subject matter and symbolism.`,

        `What I appreciate most about this painting is that it leaves room for different interpretations. Someone might focus on its historical meaning, while another viewer might connect more with its emotional or symbolic aspects. Personally, I find the themes of ${themes} the most compelling.`,

        `The composition caught my attention immediately. I think the way the artist arranges the different elements guides the viewer's eyes and creates a particular visual rhythm. Combined with the themes of ${themes}, it makes the painting feel much more meaningful than it first appears.`,

        `I wonder whether this painting reflects something personal about the artist. Sometimes the most interesting artworks are those that seem to reveal the creator's inner world. The themes of ${themes} make me think there could be a deeper autobiographical or emotional dimension here.`,

        `To me, the use of color, light, and contrast plays a major role in communicating the painting's message. These visual choices influence how we perceive its subject and atmosphere. I think they reinforce the underlying themes of ${themes} in a subtle but powerful way.`,

        `I think this artwork can be interpreted differently depending on the viewer's own experiences. What might initially appear to be a simple representation of a subject could actually raise questions about identity, society, or the passage of time. That's what makes art so interesting to me.`,

        `After spending more time looking at this painting, I notice details that I initially overlooked. The relationship between its visual elements and its themes of ${themes} creates several layers of meaning. I think this is the kind of artwork that rewards viewers who take the time to really observe it.`
    ].map((content) => ({
        painting: painting._id,
        content: content.trim().slice(0, 1000)
    }));
};

async function seedInterpretations() {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("Missing MONGODB_URI or MONGO_URI in .env");
    }

    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to MongoDB");

        const [paintings, users] = await Promise.all([
            Painting.find(),
            User.find()
        ]);

        if (paintings.length === 0) {
            throw new Error("No paintings found. Seed paintings first.");
        }

        if (users.length === 0) {
            throw new Error("No users found. Create users before seeding interpretations.");
        }

        // WARNING: This deletes all existing interpretations.
        await Interpretation.deleteMany({});

        const interpretations = [];

        for (let paintingIndex = 0; paintingIndex < paintings.length; paintingIndex++) {
            const painting = paintings[paintingIndex];
            const generated = createInterpretations(painting);

            generated.forEach((interpretation, index) => {
                interpretations.push({
                    ...interpretation,
                    author: users[
                        (paintingIndex * 10 + index) % users.length
                    ]._id
                });
            });
        }

        await Interpretation.insertMany(interpretations);

        console.log(`Processed ${paintings.length} paintings`);
        console.log(`Inserted ${interpretations.length} interpretations`);
        console.log("Interpretations seeded successfully");
    } catch (error) {
        console.error("Seeding error:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedInterpretations();
