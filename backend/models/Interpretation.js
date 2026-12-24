
const mongoose = require("mongoose");

const interpretationSchema = new mongoose.Schema(
    {
        painting: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Painting",
            required: true,
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000,
        },
    },
    {
        timestamps: true,
    }
);

interpretationSchema.index({
    painting: 1,
    createdAt: -1,
});

module.exports = mongoose.model(
    "Interpretation",
    interpretationSchema
);
