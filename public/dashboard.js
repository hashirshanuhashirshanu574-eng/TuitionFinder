const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
const name = localStorage.getItem("name");

if(!token){
  window.location.href="login.html";
}

document.getElementById("welcome").innerText = "Welcome, " + name;

/* ROLE CHECK */

if(role === "owner"){

  document.getElementById("addCenterBox").style.display="block";
  document.getElementById("enquiryCountBox").style.display="block";
  document.getElementById("centerTitle").innerText="Your Centers";

}

loadCenters();

/* LOAD CENTERS */

async function loadCenters(){

  const res = await fetch("http://localhost:5000/centers");
  const data = await res.json();

  document.getElementById("centerCount").innerText=data.length;

  const box = document.getElementById("centers");
  box.innerHTML="";

  data.forEach(c => {

    box.innerHTML += `
    <div class="card">
    <h3>${c.name}</h3>
    <p>District : ${c.district}</p>
    <p>Course : ${c.course}</p>
    <p>Fee : ₹${c.fee}</p>
    <p>Contact : ${c.contact}</p>

    ${
      role === "student"
      ? `<button onclick="enquiry('${c._id}')">Enquire</button>`
      : ""
    }

    </div>
    `;

  });

}

/* ADD CENTER */

async function addCenter(){

const center = {

name:document.getElementById("name").value,
district:document.getElementById("district").value,
course:document.getElementById("course").value,
fee:document.getElementById("fee").value,
contact:document.getElementById("contact").value

};

await fetch("http://localhost:5000/centers",{

method:"POST",

headers:{
"Content-Type":"application/json",
"Authorization":"Bearer "+token
},

body:JSON.stringify(center)

});

alert("Center Added");

loadCenters();

}

/* ENQUIRY */

async function enquiry(id){

await fetch("http://localhost:5000/enquiry",{

method:"POST",

headers:{
"Content-Type":"application/json",
"Authorization":"Bearer "+token
},

body:JSON.stringify({
centerId:id,
message:"Interested in your tuition center"
})

});

alert("Enquiry Sent");

}

/* LOGOUT */

function logout(){

localStorage.removeItem("token");
localStorage.removeItem("role");

window.location.href="login.html";

}