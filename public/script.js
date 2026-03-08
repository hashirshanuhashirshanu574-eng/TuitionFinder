const API = "https://tuitionfinder.onrender.com";

/* ================= HERO CAROUSEL ================= */
const quotes = [
  "Education is the key to success.",
  "Learning today, leading tomorrow.",
  "Find the best tuition centers near you.",
  "Quality education builds a bright future.",
  "Knowledge is power."
];

let index = 0;
function changeQuote() {
  const quoteElement = document.getElementById("quote");
  if (!quoteElement) return;

  quoteElement.classList.remove("show");
  setTimeout(() => {
    quoteElement.innerText = quotes[index];
    quoteElement.classList.add("show");
    index = (index + 1) % quotes.length;
  }, 400);
}
changeQuote();
setInterval(changeQuote, 3000);

/* ================= REGISTER ================= */
async function register() {

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;

  // check empty fields
  if (!name || !email || !password || !role) {
    alert("Please fill all fields!");
    return;
  }

  // EMAIL VALIDATION
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    alert("Please enter a valid email address");
    return;
  }

  // PASSWORD VALIDATION
  if (password.length < 6) {
    alert("Password must be at least 6 characters");
    return;
  }

  const phonePattern=/^[0-9]{10}$/;

  if(!phonePattern.test(phone)){
    alert("Pjone number must be 10 digits and numbers only");
    return;
  }

  try {

    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        phone,
        password,
        role
      })
    });

    const data = await res.json();

    if (res.ok) {
      alert("Registered Successfully! Please Login.");
      location.href = "login.html";
    } 
    else {
      alert(data.message || "Registration failed");
    }

  } catch (err) {
    console.error("Error:", err);
    alert("Server error, please check console!");
  }

}
/* ================= LOGIN ================= */
async function login() {
  try {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    
        /*validation first */
      if(!email || !password){
  alert("Please enter email and password");
  return;
}

    const res = await fetch(API + "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!data.token) {
      alert(data.message || "Login failed");
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("name", data.name);

    location.href = "dashboard.html";
  } catch (err) {
    alert("Login error");
    console.log(err);
  }


}

/* ================= LOGOUT ================= */
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("name");
  location.href = "login.html";
}

/* ================= LOAD CENTERS (STUDENT) ================= */
async function loadCenters() {
  try {
    const role = localStorage.getItem("role");
    if (!role) {
      console.log("User role not found. Redirecting to login.");
      location.href = "login.html";
      return;
    }

    const res = await fetch(API + "/centers"); // public centers
    if (!res.ok) throw new Error("Failed to fetch centers");

    const data = await res.json();
    console.log("Centers fetched:", data);

    const list = document.getElementById("centerList");
    if (!list) {
      console.log("Element with id 'centerList' not found in HTML.");
      return;
    }

    list.innerHTML = "";

    data.forEach(center => {
      list.innerHTML += `
        <div class="card">
          <h3>${center.name}</h3>
          <p>District: ${center.district}</p>
          <p>Course: ${center.course}</p>
          ${role === "student" ? 
            `<button onclick="sendEnquiry('${center._id}')">Enquire</button>` : ""}
        </div>
      `;
    });
  } catch (err) {
    console.log("Error in loadCenters():", err);
    alert("Unable to load centers. Check console for details.");
  }
}


/* ================= ADD CENTER (OWNER) ================= */
async function addCenter() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token || role !== "owner") {
    alert("Login as Owner to add center");
    return;
  }

  try {
    const name = document.getElementById("centerName")?.value.trim();
    const district = document.getElementById("district")?.value.trim();
    const course = document.getElementById("course")?.value.trim();
    const fee = document.getElementById("fee")?.value.trim();
    const contact = document.getElementById("contact")?.value.trim();

    if (!name || !district || !course || !fee || !contact) {
      alert("Please fill all center details");
      return;
    }

    const res = await fetch(API + "/centers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({ name, district, course, fee, contact })
    });

    const data = await res.json();
    console.log("Add center response:", data);

    alert(data.message || "Center added successfully");
    loadOwnerCenters(); // refresh owner's centers
  } catch (err) {
    console.log("Error in addCenter():", err);
    alert("Unable to add center. Check console for details.");
  }
}

/* ================= SEND ENQUIRY ================= */
async function sendEnquiry(centerId) {
  const token = localStorage.getItem("token");
  if (!token) { alert("Login first"); return; }

  const message = prompt("Enter your enquiry");
  if (!message) return;

  try {
    const res = await fetch(API + "/enquiry", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({ centerId, message })
    });

    const data = await res.json();
    alert(data.message || "Enquiry Sent");
  } catch (err) {
    console.log(err);
    alert("Error sending enquiry");
  }
}


async function deleteCenter(id) {
  if (!confirm("Are you sure you want to delete this center?")) return;

  const token = localStorage.getItem("token");
  try {
    const res = await fetch(`${API}/centers/${id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token }
    });
    const data = await res.json();
    alert(data.message);
    loadOwnerCenters(); // ലിസ്റ്റ് പുതുക്കാൻ
  } catch (err) {
    console.error(err);
  }
}


async function loadOwnerCenters() {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await fetch(`https://tuitionfinder.onrender.com/my-centers`, {
      headers: { Authorization: "Bearer " + token }
    });
    const data = await res.json();

    let list = document.getElementById("centerList");
    if (!list) return;

    list.innerHTML = ""; // ലിസ്റ്റ് ക്ലിയർ ചെയ്യുന്നു

    data.forEach(center => {
      // ചിത്രത്തിലുള്ളത് പോലെ കാർഡ് ഡിസൈൻ
      list.innerHTML += `
        <div class="card" style="border: 1px solid #ddd; padding: 20px; margin: 15px 0; border-radius: 12px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
          <h3>${center.name}</h3>
          <p>📍 ${center.district}</p>
          <div class="courses">
            <span style="background:#ffd700; padding: 2px 8px; border-radius: 5px; margin-right:5px;">${center.course}</span>
          </div>
          <p>📞 ${center.contact}</p>
          
          <div style="margin-top: 15px;">
            <button onclick="editCenter('${center._id}')" style="background: white; border: 1px solid #ccc; padding: 8px 20px; border-radius: 8px; cursor: pointer;">
              ✏️ Edit
            </button>
            <button onclick="deleteCenter('${center._id}')" style="background: #dc3545; color: white; border: none; padding: 8px 20px; border-radius: 8px; cursor: pointer; margin-left: 10px;">
              🗑️ Delete
            </button>
          </div>
        </div>
      `;
    });
  } catch (err) {
    console.log("Error:", err);
  }
}

async function editCenter(id) {
  const newName = prompt("Enter new Center Name:");
  const newFee = prompt("Enter new Fee:");
  if (!newName || !newFee) return;

  const token = localStorage.getItem("token");
  try {
    const res = await fetch(`${API}/centers/${id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        Authorization: "Bearer " + token 
      },
      body: JSON.stringify({ name: newName, fee: newFee })
    });
    const data = await res.json();
    alert(data.message);
    loadOwnerCenters();
  } catch (err) {
    console.error(err);
  }
}
/* ================= DASHBOARD ================= */
/* ================= DASHBOARD FIX ================= */

/* ================= DASHBOARD FIX ================= */
async function loadDashboard() {
  const role = localStorage.getItem("role");
  if (!role) { location.href = "login.html"; return; }

  const name = localStorage.getItem("name");
   const userName = document.getElementById("userName");
  if (name && userName) {
    userName.innerText = name;
  }

  // സെക്ഷനുകൾ കണ്ടെത്തുക
  const addSection = document.getElementById("addCenterSection"); // Add Center Form
  const enquirySection = document.getElementById("enquiry-section"); // Owner only

  if (role === "student") {
    // സ്റ്റുഡന്റ് ലോജിക്
    loadCenters(); // എല്ലാ സെന്ററുകളും കാണിക്കുക
    if (addSection) addSection.style.display = "none";
    if (enquirySection) enquirySection.style.display = "none"; // എൻക്വയറി കാണിക്കേണ്ട
  } 
  else if (role === "owner") {
    // ഓണർ ലോജിക്
    loadOwnerCenters(); // സ്വന്തം സെന്ററുകൾ മാത്രം
    fetchEnquiries();
    if (addSection) addSection.style.display = "block";
    if (enquirySection) enquirySection.style.display = "block"; // എൻക്വയറി കാണിക്കുക
  }
}
/*async function loadDashboard() {
  const role = localStorage.getItem("role");
  if (!role) { location.href = "login.html"; return; }

  const name = localStorage.getItem("name");
  const welcome = document.getElementById("welcome"); // ID മാറ്റി
  if (name && welcome) welcome.innerText = "Welcome, " + name;

  // Role അനുസരിച്ച് സെക്ഷൻ കാണിക്കുക
  const addSection = document.getElementById("addCenterSection");
  if (role === "student") {
    loadCenters(); // Student ആണെങ്കിൽ സെന്റർ ലിസ്റ്റ് ലോഡ് ചെയ്യുക
    if (addSection) addSection.style.display = "none";
  } else if (role === "owner") {
    loadOwnerCenters();
    if (addSection) addSection.style.display = "block";
  }
}
 */
async function fetchEnquiries() {
  const token = localStorage.getItem("token");
  const enquiryList = document.getElementById("enquiry-list");
  
  if (!enquiryList) return;

  // ലോഡിങ് കാണിക്കുന്നു
  enquiryList.innerHTML = "<p>Loading enquiries...</p>";

  try {
    const res = await fetch(`${API}/owner/enquiries`, {
      headers: { Authorization: "Bearer " + token }
    });
    
    if (!res.ok) throw new Error("Failed to fetch");

    const data = await res.json();
    
    // എൻക്വയറികൾ ഇല്ലെങ്കിൽ
    if (data.length === 0) {
        enquiryList.innerHTML = "<p>No new enquiries yet.</p>";
        return;
    }

    // ഡാറ്റ ഉണ്ടെങ്കിൽ ലിസ്റ്റ് ചെയ്യുന്നു
   enquiryList.innerHTML = data.map(enq => `
    <div class="enquiry-card">
        <p><strong>Center:</strong> ${enq.centerId ? enq.centerId.name : 'Unknown Center'}</p>
        <p><strong>Student Name:</strong> ${enq.studentId ? enq.studentId.name : 'N/A'}</p>
        <p><strong>Phone:</strong> ${enq.studentId ? enq.studentId.phone : 'N/A'}</p>
        <p><strong>Message:</strong> ${enq.message}</p>
        <small>Sent at: ${new Date(enq.createdAt).toLocaleDateString()}</small>
    </div>
`).join('')

  } catch (err) {
    console.error("Error fetching enquiries:", err);
    enquiryList.innerHTML = "<p style='color:red;'>Error loading enquiries. Try again later.</p>";
  }
}

/*====to count centers=======*/
// ഡാഷ്‌ബോർഡ് ലോഡ് ആകുമ്പോൾ ഈ ഫംഗ്‌ഷൻ വിളിക്കുന്നു
document.addEventListener('DOMContentLoaded', () => {
    loadCenterCount();
});
/* ================= കൗണ്ട് കാണിക്കാനുള്ള ഫംഗ്‌ഷൻ ================= */
async function loadCenterCount() {
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');
  const countElement = document.getElementById('centerCount');

  try {
    if (role === 'owner') {
      // Owner logic: Fetch only their centers
      const res = await fetch(`${API}/my-centers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (countElement) countElement.innerText = data.length;
    } 
    else if (role === 'student') {
      // Student logic: Fetch total count of all centers
      const res = await fetch(`${API}/api/centers-count`);
      const data = await res.json();
      if (countElement) countElement.innerText = data.count;
    }
  } catch (err) {
    console.error("Error loading count:", err);
  }
}
document.addEventListener('DOMContentLoaded', loadCenterCount);
/* ================= PAGE LOAD ================= */
window.onload = function () {
  const page = window.location.pathname.split("/").pop();
  
  if (page === "dashboard.html") {
    loadDashboard();
  } else if (page === "index.html" || page === "") {
    // ഹോം പേജിൽ സെന്റർ ലിസ്റ്റ് കാണിക്കണം എങ്കിൽ മാത്രം:
    if (typeof loadCenters === "function") loadCenters();
  }
};



