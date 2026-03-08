const express = require("express");
const router = express.Router();
const Center = require("../models/Center");
const auth = require("../middleware/auth");
const mongoose=require('mongoose');

// ADD CENTER (OWNER)
router.post("/centers", auth, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ message: "Only Owner can add center" });

    const { name, district, course, fee, contact } = req.body;
    const center = new Center({ ownerId: mew mongoose.Types.ObjectId(req.user.id), name, district, course, fee, contact });
    await center.save();

    res.json({ message: "Center added successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET ALL CENTERS (STUDENT)
router.get("/centers", async (req, res) => {
  try {
    const { district, course } = req.query;
    const filter = {};
    if (district) filter.district = district;
    if (course) filter.course = course;

    const centers = await Center.find(filter);
    res.json(centers);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// OWNER CENTERS
router.get("/my-centers", auth, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ message: "Only Owner can view their centers" });

    const centers = await Center.find({ ownerId:new mongoose.Types.ObjectId(req.user.id) });
    res.json(centers);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE CENTER
router.delete("/centers/:id", auth, async (req, res) => {
  try {
    const center = await Center.findById(req.params.id);
    if (!center) return res.status(404).json({ message: "Center not found" });
    if (center.ownerId.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    await center.deleteOne();
    res.json({ message: "Center deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

// EDIT CENTER
router.put("/centers/:id", auth, async (req, res) => {
  try {
    const center = await Center.findById(req.params.id);
    if (!center) return res.status(404).json({ message: "Center not found" });
    if (center.ownerId.toString() !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    Object.assign(center, req.body);
    await center.save();
    res.json({ message: "Center updated successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;