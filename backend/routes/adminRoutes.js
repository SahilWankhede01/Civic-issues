const express = require("express");
const {
  updateComplaintStatus,
  resolveComplaintWithProof,
  deleteComplaintAdmin,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../config/multer");

const router = express.Router();

router.put("/complaint/:id/status", protect, adminOnly, updateComplaintStatus);
router.put("/complaint/:id/resolve", protect, adminOnly, upload.single("proofImage"), resolveComplaintWithProof);
router.delete("/complaint/:id", protect, adminOnly, deleteComplaintAdmin);

module.exports = router;
