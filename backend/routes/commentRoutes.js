const express = require("express");
const { createComment, getCommentsByComplaint } = require("../controllers/commentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createComment);

router.get("/:complaintId", getCommentsByComplaint);

module.exports = router;
