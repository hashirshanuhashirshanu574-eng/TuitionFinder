const express = require("express");
const router = express.Router();
const Enquiry = require("../models/Enquiry");
const Center = require("../models/Center");
const auth = require("../middleware/auth");
const User = require("../../models/User");

// SEND ENQUIRY (STUDENT)
router.post("/enquiry", auth, async (req, res) => {
  try {
    if (req.user.role !== "student")
      return res.status(403).json({ message: "Only Student can send enquiry" });

    const { centerId, message } = req.body;
    const student=await User.findById(req.user.id);
    
    const enquiry = new Enquiry({ centerId, studentId: req.user.id, message,name:student.name,});
    await enquiry.save();

    res.json({ message: "Enquiry sent successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// VIEW ENQUIRIES (OWNER)
router.get("/owner/enquiries", auth, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ message: "Only Owner can view enquiries" });

    const centers = await Center.find({ ownerId: req.user.id });
    const centerIds = centers.map(c => c._id);
    const enquiries = await Enquiry.find({ centerId: { $in: centerIds } }).populate("studentId", "name email phone");

    res.json(enquiries);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;