const express = require("express");
const {
    getInterpretationsByPainting,
    createInterpretation,
    updateInterpretation,
    deleteInterpretation,
} = require("../controllers/interpretationController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/painting/:paintingId", getInterpretationsByPainting);
router.post("/", authMiddleware, createInterpretation);
router.put("/:id", authMiddleware, updateInterpretation);
router.delete("/:id", authMiddleware, deleteInterpretation);

module.exports = router;