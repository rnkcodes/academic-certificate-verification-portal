var defaultCerts = [
  {
    id: "CERT-101",
    name: "Aarav Sharma",
    regNo: "12618011",
    course: "B.Tech CSE",
    date: "2026-06-10",
    grade: "8.6 CGPA",
    status: "Valid",
    hideGrade: false
  },
  {
    id: "CERT-102",
    name: "Neha Verma",
    regNo: "12618024",
    course: "BCA",
    date: "2026-07-05",
    grade: "9.0 CGPA",
    status: "Valid",
    hideGrade: true
  },
  {
    id: "CERT-103",
    name: "Vikram Singh",
    regNo: "12618039",
    course: "B.Sc IT",
    date: "2026-05-18",
    grade: "7.2 CGPA",
    status: "Revoked",
    hideGrade: false
  },
  {
    id: "CERT-104",
    name: "Ananya Gupta",
    regNo: "12618052",
    course: "B.Tech CSE",
    date: "2026-08-01",
    grade: "8.9 CGPA",
    status: "Pending",
    hideGrade: false
  }
];

var defaultLogs = [
  {
    time: "27/11/2026, 10:00:00 am",
    activity: "Start",
    ref: "System",
    details: "Default certificate records loaded"
  }
];

var certs = JSON.parse(localStorage.getItem("certs")) || defaultCerts;
var logs = JSON.parse(localStorage.getItem("logs")) || defaultLogs;
var loggedIn = false;

function saveToStorage() {
  localStorage.setItem("certs", JSON.stringify(certs));
  localStorage.setItem("logs", JSON.stringify(logs));
}

function getStatusClass(status) {
  if (status === "Revoked") {
    return "status-revoked";
  }
  if (status === "Pending") {
    return "status-pending";
  }
  return "status-valid";
}

function addLog(activity, ref, details) {
  var currentTime = new Date().toLocaleString();
  logs.unshift({
    time: currentTime,
    activity: activity,
    ref: ref,
    details: details
  });
  saveToStorage();
  showLogs();
}

function showPage(pageId) {
  document.getElementById("verifyBox").style.display = "none";
  document.getElementById("issuerBox").style.display = "none";
  document.getElementById("recordsBox").style.display = "none";
  document.getElementById("auditBox").style.display = "none";

  document.getElementById(pageId).style.display = "block";

  if (pageId === "recordsBox") {
    showCerts();
  }
  if (pageId === "auditBox") {
    showLogs();
  }
}

function verifyCert() {
  var enteredId = document.getElementById("certInput").value.trim().toUpperCase();
  var output = document.getElementById("verifyOutput");

  if (enteredId === "") {
    output.innerHTML = "<p class='red-text'>Please type a Certificate ID.</p>";
    return;
  }

  var found = null;
  for (var i = 0; i < certs.length; i++) {
    if (certs[i].id.toUpperCase() === enteredId) {
      found = certs[i];
      break;
    }
  }

  if (found === null) {
    output.innerHTML = "<p class='red-text'>Certificate not found for ID: " + enteredId + "</p>";
    addLog("Verify", enteredId, "Certificate not found");
    return;
  }

  var gradeDisplay = found.grade;
  if (found.hideGrade === true) {
    gradeDisplay = "Hidden due to privacy setting";
  }

  var statusClass = getStatusClass(found.status);
  var qrLink = "https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=" + found.id;

  output.innerHTML =
    "<h3>Certificate Details</h3>" +
    "<p><b>Certificate ID:</b> " + found.id + "</p>" +
    "<p><b>Student Name:</b> " + found.name + "</p>" +
    "<p><b>Registration No:</b> " + found.regNo + "</p>" +
    "<p><b>Course:</b> " + found.course + "</p>" +
    "<p><b>Issue Date:</b> " + found.date + "</p>" +
    "<p><b>Grade / CGPA:</b> " + gradeDisplay + "</p>" +
    "<p><b>Status:</b> <span class='" + statusClass + "'>" + found.status + "</span></p>" +
    "<p><b>QR Code:</b><br><img src='" + qrLink + "' alt='QR Code'></p>";

  addLog("Verify", found.id, "Checked certificate (" + found.status + ")");
}

function loginIssuer(event) {
  event.preventDefault();
  var u = document.getElementById("userInput").value.trim();
  var p = document.getElementById("passInput").value.trim();

  if (u === "admin" && p === "1234") {
    loggedIn = true;
    document.getElementById("loginMsg").innerHTML = "";
    document.getElementById("loginFormArea").style.display = "none";
    document.getElementById("createCertArea").style.display = "block";
    addLog("Login", u, "Issuer logged in");
  } else {
    document.getElementById("loginMsg").innerHTML = "Wrong username or password (use admin / 1234).";
  }
}

function logoutIssuer() {
  loggedIn = false;
  document.getElementById("loginFormArea").style.display = "block";
  document.getElementById("createCertArea").style.display = "none";
  document.getElementById("userInput").value = "";
  document.getElementById("passInput").value = "";
  document.getElementById("addMsg").innerHTML = "";
}

function addCertificate(event) {
  event.preventDefault();

  if (loggedIn === false) {
    alert("Login first!");
    return;
  }

  var name = document.getElementById("stuName").value.trim();
  var regNo = document.getElementById("stuReg").value.trim();
  var course = document.getElementById("stuCourse").value.trim();
  var date = document.getElementById("stuDate").value;
  var grade = document.getElementById("stuGrade").value.trim();
  var status = document.getElementById("stuStatus").value;
  var hideGrade = document.getElementById("hideGradeCheck").checked;

  if (name === "" || regNo === "" || course === "" || date === "" || grade === "") {
    document.getElementById("addMsg").innerHTML = "<span class='red-text'>Please fill all required fields.</span>";
    return;
  }

  var newId = ("CERT-" + (101 + certs.length)).toUpperCase();

  certs.push({
    id: newId,
    name: name,
    regNo: regNo,
    course: course,
    date: date,
    grade: grade,
    status: status,
    hideGrade: hideGrade
  });

  saveToStorage();
  document.getElementById("addMsg").innerHTML = "Certificate added! New ID: " + newId;
  addLog("Add Cert", newId, "Added certificate for " + name + " (" + status + ")");
  event.target.reset();
}

function showCerts() {
  var tbody = document.getElementById("certTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < certs.length; i++) {
    var c = certs[i];
    var statusClass = getStatusClass(c.status);
    var row =
      "<tr>" +
      "<td>" + c.id + "</td>" +
      "<td>" + c.name + "</td>" +
      "<td>" + c.regNo + "</td>" +
      "<td>" + c.course + "</td>" +
      "<td><span class='" + statusClass + "'>" + c.status + "</span></td>" +
      "<td><button class='small-btn' onclick='quickCheck(\"" + c.id + "\")'>Verify</button></td>" +
      "</tr>";
    tbody.innerHTML += row;
  }
}

function quickCheck(id) {
  showPage("verifyBox");
  document.getElementById("certInput").value = id;
  verifyCert();
}

function showLogs() {
  var tbody = document.getElementById("auditTableBody");
  tbody.innerHTML = "";

  for (var i = 0; i < logs.length; i++) {
    var item = logs[i];
    var row =
      "<tr>" +
      "<td>" + item.time + "</td>" +
      "<td>" + item.activity + "</td>" +
      "<td>" + item.ref + "</td>" +
      "<td>" + item.details + "</td>" +
      "</tr>";
    tbody.innerHTML += row;
  }
}

showCerts();
showLogs();
