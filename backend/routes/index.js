const express = require("express");
const path = require("path");

const router = express.Router();

// API modules
router.use("/paintings", require("./paintingRoutes"));
router.use("/categories", require("./categoryRoutes"));
router.use("/users", require("./userRoutes"));
router.use("/interpretations", require("./interpretationRoutes"));
router.use("/ai", require("./aiRoutes"));

// Graph data
router.get("/graph.json", (req, res) => {
    res.sendFile(
        path.resolve(__dirname, "../data/paintings-graph.json")
    );
});

module.exports = router;