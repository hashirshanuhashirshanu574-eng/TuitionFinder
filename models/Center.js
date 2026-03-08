const mongoose = require("mongoose");

const CenterSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  district: { type: String, required: true },
  course: { type: String, required: true },
  fee: { type: String, required: true },
  contact: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Center", CenterSchema);