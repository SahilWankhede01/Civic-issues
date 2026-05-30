const Complaint = require("../models/Complaint");
const { uploadToCloudinary } = require("../config/cloudinary");

const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.status = status || complaint.status;

    if (complaint.status !== "resolved") {
      complaint.resolutionNote = "";
      complaint.resolutionProofUrl = "";
      complaint.resolvedAt = null;
      complaint.resolvedBy = null;
    }

    const updatedComplaint = await complaint.save();
    res.json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const resolveComplaintWithProof = async (req, res) => {
  try {
    const { resolutionNote } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (!resolutionNote?.trim()) {
      return res.status(400).json({ message: "Resolution note is required" });
    }

    if (!req.file?.buffer) {
      return res.status(400).json({ message: "Resolution proof image is required" });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer, "civictrack/resolutions");

    complaint.status = "resolved";
    complaint.resolutionNote = resolutionNote.trim();
    complaint.resolutionProofUrl = uploadResult.secure_url;
    complaint.resolvedAt = new Date();
    complaint.resolvedBy = req.user._id;

    const updatedComplaint = await complaint.save();
    const populatedComplaint = await Complaint.findById(updatedComplaint._id)
      .populate("userId", "name email")
      .populate("resolvedBy", "name email");

    res.json(populatedComplaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteComplaintAdmin = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    await complaint.deleteOne();
    res.json({ message: "Complaint deleted by admin" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { updateComplaintStatus, resolveComplaintWithProof, deleteComplaintAdmin };
