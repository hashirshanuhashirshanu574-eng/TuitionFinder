const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "owner"], required: true }
});

// Hash password before saving
// models/User.js - ഈ രീതിയിൽ എഴുതുക
UserSchema.pre("save", async function() { // ഇവിടെ 'next' പാരാമീറ്റർ കളയുക
  if (!this.isModified("password")) return;
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw err; // എറർ ഉണ്ടെങ്കിൽ അത് പുറത്തേക്ക് വിടുക
  }
});
// Compare password
UserSchema.methods.matchPassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("User", UserSchema);