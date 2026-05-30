const Complaint = require("../models/Complaint");
const { uploadToCloudinary } = require("../config/cloudinary");

const createComplaint = async (req, res) => {
  try {
    const { title, description, category, lat, lng } = req.body;

    if (!title || !description || !category || !lat || !lng) {
      return res.status(400).json({ message: "All complaint fields are required" });
    }

    let imageUrl = "";
    if (req.file?.buffer) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      imageUrl = uploadResult.secure_url;
    }

    const complaint = await Complaint.create({
      title,
      description,
      category,
      imageUrl,
      location: {
        lat: Number(lat),
        lng: Number(lng),
      },
      userId: req.user._id,
    });

    const populated = await Complaint.findById(complaint._id)
      .populate("userId", "name email")
      .populate("resolvedBy", "name email");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getComplaints = async (_req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("userId", "name")
      .populate("resolvedBy", "name email")
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("userId", "name email")
      .populate("resolvedBy", "name email");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const isOwner = complaint.userId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed to update this complaint" });
    }

    const { title, description, category, status, lat, lng } = req.body;

    complaint.title = title || complaint.title;
    complaint.description = description || complaint.description;
    complaint.category = category || complaint.category;
    complaint.status = status || complaint.status;
    complaint.location = {
      lat: lat ? Number(lat) : complaint.location.lat,
      lng: lng ? Number(lng) : complaint.location.lng,
    };

    if (req.file?.buffer) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      complaint.imageUrl = uploadResult.secure_url;
    }

    const updatedComplaint = await complaint.save();
    res.json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const isOwner = complaint.userId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed to delete this complaint" });
    }

    await complaint.deleteOne();
    res.json({ message: "Complaint deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleUpvoteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const userId = req.user._id.toString();
    const hasUpvoted = complaint.upvotes.some((id) => id.toString() === userId);

    complaint.upvotes = hasUpvoted
      ? complaint.upvotes.filter((id) => id.toString() !== userId)
      : [...complaint.upvotes, req.user._id];

    await complaint.save();
    res.json({ message: hasUpvoted ? "Upvote removed" : "Complaint upvoted", upvotes: complaint.upvotes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  toggleUpvoteComplaint,
};
