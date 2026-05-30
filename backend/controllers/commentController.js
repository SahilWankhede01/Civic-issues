const Comment = require("../models/Comment");
const Complaint = require("../models/Complaint");

const createComment = async (req, res) => {
  try {
    const { complaintId, text } = req.body;

    if (!complaintId || !text) {
      return res.status(400).json({ message: "complaintId and text are required" });
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const comment = await Comment.create({
      complaintId,
      userId: req.user._id,
      text,
    });

    const populated = await Comment.findById(comment._id).populate("userId", "name");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCommentsByComplaint = async (req, res) => {
  try {
    const comments = await Comment.find({ complaintId: req.params.complaintId })
      .populate("userId", "name")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createComment, getCommentsByComplaint };
