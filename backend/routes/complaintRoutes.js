const express = require("express");
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  toggleUpvoteComplaint,
} = require("../controllers/complaintController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../config/multer");

const router = express.Router();

router.route("/").post(protect, upload.single("image"), createComplaint).get(getComplaints);
router.put("/upvote/:id", protect, toggleUpvoteComplaint);
router
  .route("/:id")
  .get(getComplaintById)
  .put(protect, upload.single("image"), updateComplaint)
  .delete(protect, deleteComplaint);

module.exports = router;
