
let allComplaints = [];
if (window.location.pathname.endsWith("/admin.html")) {

    if (sessionStorage.getItem("userRole") !== "ADMIN") {
        alert("Access denied! Admin only.");
        window.location.href = "login.html";
    }

}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const user = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        const message = document.getElementById("message");

        try {
            const response = await fetch("/api/users/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(user)
            });

            const responseText = await response.text();

            let result;
            try {
                result = JSON.parse(responseText);
            } catch {
                result = { message: responseText };
            }

            if (response.ok) {
                message.style.color = "green";
                message.innerText = "Registration successful!";
                registerForm.reset();
            } else {
                message.style.color = "red";
                message.innerText =
                    result.message || result.error || responseText || "Registration failed!";
            }

        } catch (error) {
            message.style.color = "red";
            message.innerText = "Unable to connect to the server!";
            console.error(error);
        }
    });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const loginData = {
            email: email,
            password: password
        };

        const message = document.getElementById("message");

        try {
            const response = await fetch("/api/users/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            });

            const responseText = await response.text();

            let result;
            try {
                result = JSON.parse(responseText);
            } catch {
                result = { message: responseText };
            }

            if (response.ok) {
                message.style.color = "green";
                message.innerText = "Login successful! Welcome " + result.name;

                setTimeout(() => {
                    if (result.role === "ADMIN") {
                        window.location.href = "admin.html";
                    } else {
                        window.location.href = "dashboard.html";
                    }
                }, 1000);

                // Save user details for the dashboard
                sessionStorage.setItem("userId", result.id);
                sessionStorage.setItem("userName", result.name);
                sessionStorage.setItem("userRole", result.role);

            } else {
                message.style.color = "red";
                message.innerText =
                    result.message || result.error || "Invalid email or password!";
            }

        } catch (error) {
            message.style.color = "red";
            message.innerText = "Unable to connect to the server!";
            console.error(error);
        }
    });
}

// Display logged-in user's name
const userNameElement = document.getElementById("userName");

if (userNameElement) {
    userNameElement.innerText =
        sessionStorage.getItem("userName") || "User";
}

// Submit Complaint
const complaintForm = document.getElementById("complaintForm");

if (complaintForm) {
    complaintForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const userId = sessionStorage.getItem("userId");

        if (!userId) {
            alert("Please login first!");
            window.location.href = "login.html";
            return;
        }

        const complaint = {
            title: document.getElementById("title").value,
            description: document.getElementById("description").value,
            category: document.getElementById("category").value
        };

        const message = document.getElementById("complaintMessage");

        try {
            const response = await fetch(
                `/api/complaints/submit/${userId}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(complaint)
                }
            );

            const result = await response.json();

            if (response.ok) {
                message.style.color = "green";
                message.innerText = "Complaint submitted successfully!";
                complaintForm.reset();
            } else {
                message.style.color = "red";
                message.innerText = "Complaint submission failed!";
            }

        } catch (error) {
            message.style.color = "red";
            message.innerText = "Server connection failed!";
            console.error(error);
        }
    });
}




// View My Complaints
async function loadComplaints() {

    const userId = sessionStorage.getItem("userId");
    const complaintList = document.getElementById("complaintList");

    if (!userId) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`/api/complaints/user/${userId}`);

        const complaints = await response.json();
        // Update Dashboard Statistics
        document.getElementById("totalComplaints").textContent =
            complaints.length;

        document.getElementById("submittedComplaints").textContent =
            complaints.filter(c => c.status === "SUBMITTED").length;

        document.getElementById("progressComplaints").textContent =
            complaints.filter(c => c.status === "IN_PROGRESS").length;

        document.getElementById("resolvedComplaints").textContent =
            complaints.filter(c => c.status === "RESOLVED").length;
        if (!response.ok) {
            throw new Error("Unable to fetch complaints");
        }

        complaintList.innerHTML = "";

        if (complaints.length === 0) {
            complaintList.innerHTML = "<p>No complaints found.</p>";
            return;
        }

        complaints.forEach(complaint => {

            let statusClass = "";

            if (complaint.status === "SUBMITTED") {
                statusClass = "status-submitted";
            } else if (complaint.status === "IN_PROGRESS") {
                statusClass = "status-progress";
            } else if (complaint.status === "RESOLVED") {
                statusClass = "status-resolved";
            }

            const submittedDone = true;
            const processingDone =
                complaint.status === "IN_PROGRESS" ||
                complaint.status === "RESOLVED";

            const resolvedDone = complaint.status === "RESOLVED";

            complaintList.innerHTML += `
                <div class="complaint-card">

                    <h3>${complaint.title}</h3>

                    <p><strong>Description:</strong> ${complaint.description}</p>

                    <p><strong>Category:</strong> ${complaint.category}</p>

                    <p>
                        <strong>Status:</strong>
                        <span class="status-badge ${statusClass}">
                            ${complaint.status}
                        </span>
                    </p>

                    <div class="tracking-section">

                        <h4>Complaint Tracking</h4>

                        <div class="tracking-step ${submittedDone ? "completed" : ""}">
                            <span class="tracking-circle">1</span>
                            <span>Complaint Submitted</span>
                        </div>

                        <div class="tracking-line ${processingDone ? "active" : ""}"></div>

                        <div class="tracking-step ${processingDone ? "completed" : ""}">
                            <span class="tracking-circle">2</span>
                            <span>Admin Processing</span>
                        </div>

                        <div class="tracking-line ${resolvedDone ? "active" : ""}"></div>

                        <div class="tracking-step ${resolvedDone ? "completed" : ""}">
                            <span class="tracking-circle">3</span>
                            <span>Complaint Resolved</span>
                        </div>

                    </div>

                    <p><strong>Admin Remarks:</strong>
                        ${complaint.adminRemarks || "Not updated yet"}
                    </p>

                </div>
            `;
        });

    } catch (error) {
        complaintList.innerHTML = "<p>Unable to load complaints.</p>";
        console.error(error);
    }
}


// Logout

async function logout() {
    try {
        await fetch("/api/users/logout", {
            method: "POST"
        });

        sessionStorage.clear();
        window.location.href = "login.html";

    } catch (error) {
        console.error("Logout failed:", error);
        alert("Unable to logout. Please try again.");
    }
}



// View all complaints in Admin Dashboard
async function loadAllComplaints() {

    try {
        const response = await fetch("/api/admin/complaints");

        if (!response.ok) {
            throw new Error("Unable to fetch complaints");
        }

        allComplaints = await response.json();

        // Update Admin Dashboard Statistics
        document.getElementById("adminTotalComplaints").textContent =
            allComplaints.length;

        document.getElementById("adminSubmittedComplaints").textContent =
            allComplaints.filter(c => c.status === "SUBMITTED").length;

        document.getElementById("adminProgressComplaints").textContent =
            allComplaints.filter(c => c.status === "IN_PROGRESS").length;

        document.getElementById("adminResolvedComplaints").textContent =
            allComplaints.filter(c => c.status === "RESOLVED").length;

        // Display all complaints
        displayAdminComplaints(allComplaints);

    } catch (error) {
        document.getElementById("adminComplaintList").innerHTML =
            "<p>Unable to load complaints. Please try again.</p>";

        console.error(error);
    }
}



// Update complaint status and remarks
async function updateComplaint(id) {

    const status = document.getElementById(`status-${id}`).value;

    const adminRemarks =
        document.getElementById(`remarks-${id}`).value;

    const updateData = {
        status: status,
        adminRemarks: adminRemarks
    };

    try {
        const response = await fetch(
            `/api/admin/complaints/${id}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updateData)
            }
        );

        if (response.ok) {
            alert("Complaint updated successfully!");
            loadAllComplaints();
        } else {
            alert("Failed to update complaint!");
        }

    } catch (error) {
        alert("Server connection failed!");
        console.error(error);
    }
}

document.addEventListener("DOMContentLoaded", function () {

    if (window.location.pathname.endsWith("/admin.html")) {

        if (sessionStorage.getItem("userRole") !== "ADMIN") {
            alert("Access denied! Admin only.");
            window.location.replace("login.html");
        }

    }

});
// Search and Filter Complaints
function filterComplaints() {

    const searchValue = document
        .getElementById("searchComplaint")
        .value.toLowerCase();

    const statusValue = document
        .getElementById("filterStatus")
        .value;

    const filteredComplaints = allComplaints.filter(complaint => {

        const title = complaint.title.toLowerCase();
        const userName = complaint.user.name.toLowerCase();

        const matchesSearch =
            title.includes(searchValue) ||
            userName.includes(searchValue);

        const matchesStatus =
            statusValue === "ALL" ||
            complaint.status === statusValue;

        return matchesSearch && matchesStatus;
    });

    displayAdminComplaints(filteredComplaints);
}
// Display Admin Complaints
function displayAdminComplaints(complaints) {

    const complaintList =
        document.getElementById("adminComplaintList");

    complaintList.innerHTML = "";

    if (complaints.length === 0) {
        complaintList.innerHTML =
            "<p>No matching complaints found.</p>";
        return;
    }

    complaints.forEach(complaint => {

        let statusClass = "";

        if (complaint.status === "SUBMITTED") {
            statusClass = "status-submitted";
        } else if (complaint.status === "IN_PROGRESS") {
            statusClass = "status-progress";
        } else if (complaint.status === "RESOLVED") {
            statusClass = "status-resolved";
        }

        complaintList.innerHTML += `
            <div class="admin-card">

                <h3>${complaint.title}</h3>

                <p><strong>Complaint ID:</strong> ${complaint.id}</p>
                <p><strong>User:</strong> ${complaint.user.name}</p>
                <p><strong>Email:</strong> ${complaint.user.email}</p>
                <p><strong>Description:</strong> ${complaint.description}</p>
                <p><strong>Category:</strong> ${complaint.category}</p>

                <p>
                    <strong>Current Status:</strong>
                    <span class="status-badge ${statusClass}">
                        ${complaint.status}
                    </span>
                </p>

                <label>Update Status:</label>

                <select id="status-${complaint.id}">
                    <option value="SUBMITTED">SUBMITTED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                </select>

                <textarea id="remarks-${complaint.id}"
                    placeholder="Enter admin remarks">${complaint.adminRemarks || ""}</textarea>

                <button class="btn"
                    onclick="updateComplaint(${complaint.id})">
                    Update Complaint
                </button>

                <hr>

            </div>
        `;

        document.getElementById(`status-${complaint.id}`).value =
            complaint.status;
    });
}


