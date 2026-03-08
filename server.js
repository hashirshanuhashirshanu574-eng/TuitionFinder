require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./models/User");
const Center = require("./models/Center");
const Enquiry = require("./models/Enquiry");
const verifyToken = require("./middleware/auth");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/* ================= DATABASE ================= */
/* ================= DATABASE ================= */
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => {
    console.error("DB Connection Error:", err);
    process.exit(1); // എറർ ഉണ്ടെങ്കിൽ സെർവർ സ്റ്റോപ്പ് ചെയ്യുക
  });
/* ================= REGISTER ================= */
app.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password || !role)
      return res.status(400).json({ message: "All fields required" });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already exists" });

    // ഇവിടെ ഹാഷിംഗ് ഒഴിവാക്കുക, കാരണം ഇത് User.js-ൽ നടക്കുന്നുണ്ട്
    const user = new User({ name, email, password, role });
    await user.save();

    res.json({ message: "User Registered Successfully ✅" });
  } catch (err) {
    console.error("REGISTER_ERROR:", err); 
    res.status(500).json({ message: "Database error" });
  }
});

/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "2h" });

    res.json({
      token,
      role: user.role,
      name: user.name
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});
/* ================= ADD CENTER (OWNER ONLY) ================= */
app.post("/centers", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ message: "Only Owner can add center" });

    const { name, district, course, fee, contact } = req.body;
    if (!name || !district || !course || !fee || !contact) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const center = new Center({ ownerId: req.user.id, name, district, course, fee, contact });
    await center.save();

    console.log("New Center Added:", center);

    // Return the saved center as well
    res.json({ message: "Center Added Successfully ✅", center });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

/* ================= GET ALL CENTERS (STUDENT) ================= */
app.get("/centers", async (req, res) => {
  try {
    // ഫിൽട്ടർ ഇല്ലാതെ എല്ലാ സെന്ററുകളും എടുക്കുന്നു
    const centers = await Center.find({}).lean(); 
    res.json(centers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});
/* ================= GET ALL CENTERS (STUDENT) ================= */
/*app.get("/centers", async (req, res) => {
  try {
    const { district, course } = req.query;
    let filter = {};
    if (district) filter.district = district;
    if (course) filter.course = course;

    const centers = await Center.find(filter).lean(); // lean() avoids Mongoose objects issues
    res.json(centers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

/* ================= GET OWNER CENTERS ================= */
/* ================= GET OWNER CENTERS ================= */
app.get("/my-centers", verifyToken, async (req, res) => {
    try {
        if (req.user.role !== "owner")
            return res.status(403).json({ message: "Only Owner can view their centers" });

        const ownerId = new mongoose.Types.ObjectId(req.user.id);
        const centers = await Center.find({ ownerId: ownerId }).lean();

        console.log("Found Centers Count:", centers.length);
        res.json(centers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error" });
    }
});


app.get("/test", (req, res) => {
    res.json({ message: "Server is working perfectly!" });
});
/* ================= GET OWNER CENTERS ================= */
/*app.get("/my-centers", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ message: "Only Owner can view their centers" });

    const centers = await Center.find({ ownerId: req.user.id }).lean();
    res.json(centers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

/* ================= SEND ENQUIRY ================= */
app.post("/enquiry", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "student")
      return res.status(403).json({ message: "Only Student can send enquiry" });

    const { centerId, message } = req.body;
    if (!centerId || !message) return res.status(400).json({ message: "Center ID and message required" });

    const enquiry = new Enquiry({ centerId, studentId: req.user.id, message });
    await enquiry.save();

    res.json({ message: "Enquiry Sent Successfully ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});

/* ================= VIEW ENQUIRIES (OWNER ONLY) ================= */
app.get("/owner/enquiries", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ message: "Only Owner can view enquiries" });

    // ഓണറിന്റെ സെന്ററുകൾ കണ്ടെത്തുന്നു
    const centers = await Center.find({ ownerId: req.user.id }).lean();
    const centerIds = centers.map(c => c._id);
    
    // എൻക്വയറികൾ ഫെച്ച് ചെയ്ത് വിവരങ്ങൾ പോപ്പുലേറ്റ് ചെയ്യുന്നു
    const enquiries = await Enquiry.find({ centerId: { $in: centerIds } })
      .populate('centerId', 'name')      // സെന്ററിന്റെ പേര് മാത്രം
      .populate('studentId', 'name phone') // സ്റ്റുഡന്റിന്റെ പേരും ഫോൺ നമ്പറും
      .lean(); // ഇതിനെ സാധാരണ JS ഒബ്ജക്റ്റ് ആക്കുന്നു

    res.json(enquiries); // ഡാറ്റ ക്ലയന്റിലേക്ക് അയക്കുന്നു
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
});
/* ================= SERVER START ================= */
app.listen(process.env.PORT || 5000, () => console.log("Server running on port 🚀"));


/* ================= DELETE CENTER API ================= */
app.delete("/centers/:id", verifyToken, async (req, res) => {
  try {
    // ഓണർക്ക് സ്വന്തം സെന്റർ മാത്രമേ ഡിലീറ്റ് ചെയ്യാൻ കഴിയൂ എന്ന് ഉറപ്പാക്കുന്നു
    const center = await Center.findOneAndDelete({ _id: req.params.id, ownerId: req.user.id });
    
    if (!center) return res.status(404).json({ message: "സെന്റർ കണ്ടെത്താനായില്ല അല്ലെങ്കിൽ അനുമതിയില്ല" });
    
    res.json({ message: "സെന്റർ വിജയകരമായി നീക്കം ചെയ്തു 🗑️" });
  } catch (err) {
    res.status(500).json({ message: "ഡിലീറ്റ് ചെയ്യുന്നതിൽ പിശക് സംഭവിച്ചു" });
  }
});

/* ================= EDIT CENTER API ================= */
app.put("/centers/:id", verifyToken, async (req, res) => {
  try {
    const { name, fee } = req.body;
    
    // ഓണർക്ക് സ്വന്തം സെന്റർ മാത്രമേ എഡിറ്റ് ചെയ്യാൻ കഴിയൂ
    const center = await Center.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user.id },
      { name, fee },
      { new: true }
    );

    if (!center) return res.status(404).json({ message: "അപ്‌ഡേറ്റ് ചെയ്യാൻ സാധിച്ചില്ല" });

    res.json({ message: "വിവരങ്ങൾ വിജയകരമായി മാറ്റി ✅" });
  } catch (err) {
    res.status(500).json({ message: "സെർവർ പിശക്" });
  }
});

// Get total count of all centers (For Students)
// Get total count of all centers (Public route)
app.get("/api/centers-count", async (req, res) => {
  try {
    const count = await Center.countDocuments({}); 
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});