
const express = require("express");
const {
    askAI,
    analyzeInterpretation,
} = require("../controllers/aiController");

const router = express.Router();

router.post("/ask", askAI);
router.post("/analyze-interpretation", analyzeInterpretation);

module.exports = router;
