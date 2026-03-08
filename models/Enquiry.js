const mongoose = require("mongoose");

const EnquirySchema = new mongoose.Schema({
  centerId: { type: mongoose.Schema.Types.ObjectId, ref: "Center", required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Enquiry", EnquirySchema);