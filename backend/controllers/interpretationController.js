
const Interpretation = require("../models/Interpretation");
const Painting = require("../models/Painting");
const logger = require("../utils/logger");

// GET interpretations for a painting
const getInterpretationsByPainting = async (req, res) => {
    try {
        const { paintingId } = req.params;

        logger.info("Fetching painting interpretations", {
            paintingId,
        });

        const painting = await Painting.findById(paintingId);

        if (!painting) {
            return res.status(404).json({
                message: "Painting not found",
            });
        }

        const interpretations = await Interpretation.find({
            painting: paintingId,
        })
            .populate("author", "username")
            .sort({ createdAt: -1 });

        logger.info("Painting interpretations fetched successfully", {
            paintingId,
            count: interpretations.length,
        });

        res.json(interpretations);
    } catch (err) {
        logger.error("Failed to fetch painting interpretations", {
            paintingId: req.params.paintingId,
            error: err,
        });

        res.status(500).json({
            message: "Server error",
        });
    }
};

// CREATE interpretation
const createInterpretation = async (req, res) => {
    try {
        const { paintingId, content } = req.body;
        const userId = req.user.id;

        if (!paintingId || !content || !content.trim()) {
            return res.status(400).json({
                message: "Painting ID and interpretation content are required",
            });
        }

        if (content.trim().length > 1000) {
            return res.status(400).json({
                message: "Interpretation cannot exceed 1000 characters",
            });
        }

        const painting = await Painting.findById(paintingId);

        if (!painting) {
            return res.status(404).json({
                message: "Painting not found",
            });
        }

        const interpretation = await Interpretation.create({
            painting: paintingId,
            author: userId,
            content: content.trim(),
        });

        const populatedInterpretation = await Interpretation.findById(
            interpretation._id
        ).populate("author", "username");

        logger.info("Interpretation created successfully", {
            interpretationId: interpretation._id,
            paintingId,
            userId,
        });

        res.status(201).json(populatedInterpretation);
    } catch (err) {
        logger.error("Failed to create interpretation", {
            error: err,
            userId: req.user?.id,
        });

        res.status(500).json({
            message: "Server error",
        });
    }
};

// DELETE interpretation
const deleteInterpretation = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const interpretation = await Interpretation.findById(id);

        if (!interpretation) {
            return res.status(404).json({
                message: "Interpretation not found",
            });
        }

        if (interpretation.author.toString() !== userId) {
            return res.status(403).json({
                message: "You can only delete your own interpretations",
            });
        }

        await interpretation.deleteOne();

        logger.info("Interpretation deleted successfully", {
            interpretationId: id,
            userId,
        });

        res.json({
            message: "Interpretation deleted successfully",
        });
    } catch (err) {
        logger.error("Failed to delete interpretation", {
            interpretationId: req.params.id,
            error: err,
        });

        res.status(500).json({
            message: "Server error",
        });
    }
};

// UPDATE interpretation
const updateInterpretation = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const userId = req.user.id;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Interpretation content is required",
            });
        }

        if (content.trim().length > 1000) {
            return res.status(400).json({
                message: "Interpretation cannot exceed 1000 characters",
            });
        }

        const interpretation = await Interpretation.findById(id);

        if (!interpretation) {
            return res.status(404).json({
                message: "Interpretation not found",
            });
        }

        if (interpretation.author.toString() !== userId) {
            return res.status(403).json({
                message: "You can only edit your own interpretations",
            });
        }

        interpretation.content = content.trim();
        await interpretation.save();

        const updatedInterpretation = await Interpretation.findById(id)
            .populate("author", "username");

        logger.info("Interpretation updated successfully", {
            interpretationId: id,
            userId,
        });

        res.json(updatedInterpretation);
    } catch (err) {
        logger.error("Failed to update interpretation", {
            interpretationId: req.params.id,
            error: err,
        });

        res.status(500).json({
            message: "Server error",
        });
    }
};

module.exports = {
    getInterpretationsByPainting,
    createInterpretation,
    updateInterpretation,
    deleteInterpretation,
};