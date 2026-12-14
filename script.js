function getData(key, fallback = []) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null ? fallback : value;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let applications = getData("applications");
let guidelines = getData("guidelines");
let decisions = getData("decisions");
let policies = getData("policies");
let documents = getData("documents");
let assessments = getData("assessments");
let timelines = getData("timelines");
let notes = getData("notes");

if (applications.length === 0 && !localStorage.getItem("demoLoaded")) {
    applications = [
        {
            id: "APP1001",
            name: "Rahul Sharma",
            email: "rahul@example.com",
            type: "Health Insurance",
            age: 28,
            income: 500000,
            coverage: 1000000,
            score: 20,
            risk: "Low",
            status: "Approved"
        },
        {
            id: "APP1002",
            name: "Priya Kumar",
            email: "priya@example.com",
            type: "Life Insurance",
            age: 42,
            income: 700000,
            coverage: 2000000,
            score: 50,
            risk: "Medium",
            status: "Under Review"
        },
        {
            id: "APP1003",
            name: "Arjun Rao",
            email: "arjun@example.com",
            type: "Vehicle Insurance",
            age: 55,
            income: 400000,
            coverage: 800000,
            score: 70,
            risk: "High",
            status: "Pending"
        },
        {
            id: "APP1004",
            name: "Sneha Patil",
            email: "sneha@example.com",
            type: "Property Insurance",
            age: 65,
            income: 900000,
            coverage: 3000000,
            score: 90,
            risk: "Critical",
            status: "Declined"
        }
    ];

    saveData("applications", applications);
    localStorage.setItem("demoLoaded", "true");

    saveData("timelines", applications.map(a => ({
        id: a.id,
        events: [{
            event: "Application submitted",
            date: new Date().toLocaleString()
        }]
    })));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function refreshData() {
    applications = getData("applications");
    guidelines = getData("guidelines");
    decisions = getData("decisions");
    policies = getData("policies");
    documents = getData("documents");
    assessments = getData("assessments");
    timelines = getData("timelines");
    notes = getData("notes");
}

function addTimeline(id, event) {
    timelines = getData("timelines");
    let record = timelines.find(t => t.id === id);

    if (!record) {
        record = { id: id, events: [] };
        timelines.push(record);
    }

    record.events.push({
        event: event,
        date: new Date().toLocaleString()
    });

    saveData("timelines", timelines);
}

function riskClass(risk) {
    return String(risk).toLowerCase();
}

function riskBadge(risk) {
    return `<span class="status ${riskClass(risk)}">${escapeHTML(risk)} Risk</span>`;
}

function statusBadge(status) {
    const type = status === "Approved" ? "low" :
        status === "Declined" ? "critical" :
        status === "Pending" ? "medium" : "neutral";

    return `<span class="status ${type}">${escapeHTML(status)}</span>`;
}


const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim().toLowerCase();
        const password = document.getElementById("regPassword").value;

        if (!name || !email || password.length < 6) {
            alert("Please enter valid details.");
            return;
        }

        let users = getData("users");

        if (users.some(user => user.email === email)) {
            alert("This email is already registered.");
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        saveData("users", users);

        alert("Registration successful! Please login.");
        window.location.href = "login.html";
    });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const users = getData("users");

        const user = users.find(u =>
            u.email === email && u.password === password
        );

        if (!user) {
            alert("Invalid email or password. Please register first.");
            return;
        }

        sessionStorage.setItem("loggedIn", "true");
        sessionStorage.setItem("currentUser", user.name);
        window.location.href = "index.html";
    });
}

const currentPage = window.location.pathname.split("/").pop();

const protectedPages = [
    "index.html",
    "applications.html",
    "risk-assessment.html",
    "guidelines.html",
    "decisions.html",
    "policies.html",
    "documents.html",
    "reports.html"
];

if (protectedPages.includes(currentPage) &&
    sessionStorage.getItem("loggedIn") !== "true") {
    window.location.replace("login.html");
}

function logout() {
    sessionStorage.removeItem("loggedIn");
    sessionStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

function toggleDarkMode() {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark") ? "true" : "false"
    );
}

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

function loadDashboard() {
    const total = document.getElementById("totalApplications");
    if (!total) return;

    refreshData();

    total.textContent = applications.length;

    document.getElementById("reviewApplications").textContent =
        applications.filter(a => a.status === "Under Review").length;

    document.getElementById("approvedApplications").textContent =
        applications.filter(a => a.status === "Approved").length;

    document.getElementById("declinedApplications").textContent =
        applications.filter(a => a.status === "Declined").length;

    const risks = ["Low", "Medium", "High", "Critical"];

    document.getElementById("riskSummary").innerHTML =
        risks.map(risk => {
            const count = applications.filter(a => a.risk === risk).length;

            return `
                <div class="report-bar">
                    <p><span>${risk} Risk</span><strong>${count}</strong></p>
                    <div class="bar">
                        <span style="width:${applications.length ?
                            count / applications.length * 100 : 0}%"></span>
                    </div>
                </div>
            `;
        }).join("");

    document.getElementById("recentApplications").innerHTML =
        applications.slice(-5).reverse().map(a => `
            <tr>
                <td>${escapeHTML(a.id)}</td>
                <td>${escapeHTML(a.name)}</td>
                <td>${escapeHTML(a.type)}</td>
                <td>${riskBadge(a.risk)}</td>
                <td>${statusBadge(a.status)}</td>
            </tr>
        `).join("") || "<tr><td colspan='5'>No applications found.</td></tr>";
}

const applicationForm = document.getElementById("applicationForm");

if (applicationForm) {
    applicationForm.addEventListener("submit", function(e) {
        e.preventDefault();

        refreshData();

        const app = {
            id: "APP" + Date.now(),
            name: document.getElementById("appName").value.trim(),
            email: document.getElementById("appEmail").value.trim(),
            type: document.getElementById("appType").value,
            age: Number(document.getElementById("appAge").value),
            income: Number(document.getElementById("appIncome").value),
            coverage: Number(document.getElementById("appCoverage").value),
            score: 0,
            risk: "Low",
            status: "Submitted"
        };

        applications.push(app);
        saveData("applications", applications);

        addTimeline(app.id, "Application submitted");

        alert("Application submitted successfully!");
        applicationForm.reset();

        displayApplications();
    });
}

function displayApplications() {
    const table = document.getElementById("applicationTable");
    if (!table) return;

    refreshData();

    const search = document.getElementById("searchApplication").value.toLowerCase();
    const filter = document.getElementById("filterStatus").value;

    const filtered = applications.filter(a =>
        (a.name.toLowerCase().includes(search) ||
         a.id.toLowerCase().includes(search)) &&
        (!filter || a.status === filter)
    );

    table.innerHTML = filtered.map(a => `
        <tr>
            <td>${escapeHTML(a.id)}</td>
            <td>${escapeHTML(a.name)}</td>
            <td>${escapeHTML(a.type)}</td>
            <td>${escapeHTML(a.age)}</td>
            <td>${riskBadge(a.risk)}</td>
            <td>${statusBadge(a.status)}</td>
            <td>
                <button onclick="viewTimeline('${a.id}')">Timeline</button>
                <button onclick="addApplicationNote('${a.id}')">Add Note</button>
            </td>
        </tr>
    `).join("") || "<tr><td colspan='7'>No applications found.</td></tr>";
}

function addApplicationNote(id) {
    const note = prompt("Enter your application note:");

    if (!note || !note.trim()) return;

    notes = getData("notes");
    notes.push({
        id: id,
        note: note.trim(),
        date: new Date().toLocaleString()
    });

    saveData("notes", notes);
    addTimeline(id, "Note added");

    alert("Note saved successfully.");
}

function viewTimeline(id) {
    const record = getData("timelines").find(t => t.id === id);

    if (!record || !record.events.length) {
        alert("No timeline available.");
        return;
    }

    alert(
        "APPLICATION TIMELINE\n\n" +
        record.events.map(e => e.event + "\n" + e.date).join("\n\n")
    );
}

function populateSelect(elementId, approvedOnly = false) {
    const select = document.getElementById(elementId);
    if (!select) return;

    refreshData();

    const oldValue = select.value;
    const list = approvedOnly
        ? applications.filter(a => a.status === "Approved")
        : applications;

    select.innerHTML = '<option value="">Select Application</option>' +
        list.map(a => `
            <option value="${escapeHTML(a.id)}">
                ${escapeHTML(a.name)} - ${escapeHTML(a.id)}
            </option>
        `).join("");

    if (list.some(a => a.id === oldValue)) {
        select.value = oldValue;
    }
}

const riskForm = document.getElementById("riskForm");

if (riskForm) {
    riskForm.addEventListener("submit", function(e) {
        e.preventDefault();

        refreshData();

        const id = document.getElementById("riskApplication").value;
        const app = applications.find(a => a.id === id);

        if (!app) {
            alert("Please select a valid application.");
            return;
        }

        const health = Number(document.getElementById("healthRisk").value);
        const age = Number(document.getElementById("ageRisk").value);
        const financial = Number(document.getElementById("financialRisk").value);

        const score = Math.round((health + age + financial) / 90 * 100);

        const risk = score <= 33 ? "Low" :
            score <= 66 ? "Medium" :
            score <= 85 ? "High" : "Critical";

        app.score = score;
        app.risk = risk;

        saveData("applications", applications);

        assessments = getData("assessments");

        assessments.push({
            id: app.id,
            name: app.name,
            score: score,
            risk: risk,
            date: new Date().toLocaleString()
        });

        saveData("assessments", assessments);
        addTimeline(id, "Risk assessment completed: " + risk);

        document.getElementById("riskResult").innerHTML = `
            <div class="guideline-item">
                <h3>Risk Score: ${score}/100</h3>
                <h3>${riskBadge(risk)}</h3>
                <p>Risk assessment completed successfully.</p>
            </div>
        `;

        displayRiskTable();
    });
}

function displayRiskTable() {
    const table = document.getElementById("riskTable");
    if (!table) return;

    refreshData();

    table.innerHTML = applications.filter(a => a.score > 0).map(a => `
        <tr>
            <td>${escapeHTML(a.id)}</td>
            <td>${escapeHTML(a.name)}</td>
            <td>${a.score}/100</td>
            <td>${riskBadge(a.risk)}</td>
        </tr>
    `).join("") || "<tr><td colspan='4'>No risk assessments available.</td></tr>";
}

const guidelineForm = document.getElementById("guidelineForm");

if (guidelineForm) {
    guidelineForm.addEventListener("submit", function(e) {
        e.preventDefault();

        guidelines = getData("guidelines");

        guidelines.push({
            id: Date.now(),
            title: document.getElementById("guidelineTitle").value.trim(),
            category: document.getElementById("guidelineCategory").value,
            description: document.getElementById("guidelineDescription").value.trim()
        });

        saveData("guidelines", guidelines);

        guidelineForm.reset();
        displayGuidelines();

        alert("Guideline added successfully.");
    });
}

function displayGuidelines() {
    const list = document.getElementById("guidelineList");
    if (!list) return;

    guidelines = getData("guidelines");

    list.innerHTML = guidelines.map(g => `
        <div class="guideline-item">
            <h4>${escapeHTML(g.title)}</h4>
            <p><strong>Category:</strong> ${escapeHTML(g.category)}</p>
            <p>${escapeHTML(g.description)}</p>
            <br>
            <button class="danger-btn" onclick="deleteGuideline(${g.id})">Delete</button>
        </div>
    `).join("") || "<p>No guidelines added yet.</p>";
}

function deleteGuideline(id) {
    if (!confirm("Delete this guideline?")) return;

    guidelines = getData("guidelines").filter(g => g.id !== id);
    saveData("guidelines", guidelines);
    displayGuidelines();
}

const decisionForm = document.getElementById("decisionForm");

if (decisionForm) {
    decisionForm.addEventListener("submit", function(e) {
        e.preventDefault();

        refreshData();

        const id = document.getElementById("decisionApplication").value;
        const app = applications.find(a => a.id === id);

        if (!app) {
            alert("Please select an application.");
            return;
        }

        const decision = document.getElementById("decisionType").value;
        const note = document.getElementById("decisionNote").value.trim();

        if (decision === "Approved" && app.score > 85) {
            alert("Critical-risk applications require senior review in this demo. Please select Refer to Senior.");
            return;
        }

        app.status = decision;

        if (decision === "Referred to Senior") {
            app.status = "Under Review";
        }

        if (decision === "Counter Offer") {
            app.status = "Pending";
        }

        saveData("applications", applications);

        decisions = getData("decisions");

        decisions.push({
            id: id,
            name: app.name,
            decision: decision,
            note: note,
            date: new Date().toLocaleString()
        });

        saveData("decisions", decisions);
        addTimeline(id, "Decision recorded: " + decision);

        alert("Decision saved successfully!");

        decisionForm.reset();
        displayDecisions();
    });
}

function displayDecisions() {
    const table = document.getElementById("decisionTable");
    if (!table) return;

    decisions = getData("decisions");

    table.innerHTML = decisions.map(d => `
        <tr>
            <td>${escapeHTML(d.id)}</td>
            <td>${escapeHTML(d.name)}</td>
            <td>${escapeHTML(d.decision)}</td>
            <td>${escapeHTML(d.note || "-")}</td>
            <td>${escapeHTML(d.date)}</td>
        </tr>
    `).join("") || "<tr><td colspan='5'>No decisions recorded.</td></tr>";
}

const policyForm = document.getElementById("policyForm");

if (policyForm) {
    policyForm.addEventListener("submit", function(e) {
        e.preventDefault();

        refreshData();

        const id = document.getElementById("policyApplication").value;
        const app = applications.find(a => a.id === id);

        if (!app || app.status !== "Approved") {
            alert("Only approved applications can receive policies.");
            return;
        }

        policies = getData("policies");

        if (policies.some(p => p.applicationId === id)) {
            alert("A policy has already been issued for this application.");
            return;
        }

        const policy = {
            id: "POL" + Date.now(),
            applicationId: id,
            name: app.name,
            type: app.type,
            premium: Number(document.getElementById("policyPremium").value),
            date: new Date().toLocaleDateString()
        };

        policies.push(policy);
        saveData("policies", policies);

        addTimeline(id, "Policy issued: " + policy.id);

        policyForm.reset();
        displayPolicies();

        alert("Policy generated successfully!");
    });
}

function displayPolicies() {
    const table = document.getElementById("policyTable");
    if (!table) return;

    policies = getData("policies");

    table.innerHTML = policies.map(p => `
        <tr>
            <td>${escapeHTML(p.id)}</td>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.type)}</td>
            <td>₹${Number(p.premium).toLocaleString("en-IN")}</td>
            <td><button onclick="printPolicy('${p.id}')">Print Policy</button></td>
        </tr>
    `).join("") || "<tr><td colspan='5'>No policies issued.</td></tr>";
}

function printPolicy(id) {
    const policy = getData("policies").find(p => p.id === id);
    if (!policy) return;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Please allow pop-ups to print the policy.");
        return;
    }

    const content = `
        <!DOCTYPE html>
        <html>
        <head><title>Insurance Policy</title></head>
        <body style="font-family:Arial;padding:40px">
            <h1>UnderwritePro</h1>
            <h2>Insurance Policy Document</h2>
            <hr>
            <p><strong>Policy ID:</strong> ${escapeHTML(policy.id)}</p>
            <p><strong>Applicant:</strong> ${escapeHTML(policy.name)}</p>
            <p><strong>Insurance Type:</strong> ${escapeHTML(policy.type)}</p>
            <p><strong>Premium:</strong> ₹${Number(policy.premium).toLocaleString("en-IN")}</p>
            <p><strong>Issue Date:</strong> ${escapeHTML(policy.date)}</p>
            <hr>
            <p>This is a demonstration policy document generated by UnderwritePro.</p>
        </body>
        </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.onload = () => printWindow.print();
}

const documentForm = document.getElementById("documentForm");

if (documentForm) {
    documentForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const id = document.getElementById("documentApplication").value;
        const file = document.getElementById("documentFile").files[0];

        if (!id || !file) {
            alert("Please select an application and a file.");
            return;
        }

        if (file.size > 1024 * 1024) {
            alert("Please upload a file smaller than 1 MB.");
            return;
        }

        const allowed = /\.(pdf|jpg|jpeg|png|doc|docx)$/i;

        if (!allowed.test(file.name)) {
            alert("Unsupported file type.");
            return;
        }

        const reader = new FileReader();

        reader.onload = function() {
            documents = getData("documents");

            documents.push({
                id: Date.now(),
                applicationId: id,
                name: file.name,
                data: reader.result,
                date: new Date().toLocaleDateString()
            });

            try {
                saveData("documents", documents);
            } catch (error) {
                alert("Storage limit reached. Delete some documents and try again.");
                return;
            }

            addTimeline(id, "Document uploaded: " + file.name);

            documentForm.reset();
            displayDocuments();

            alert("Document uploaded successfully.");
        };

        reader.readAsDataURL(file);
    });
}

function displayDocuments() {
    const table = document.getElementById("documentTable");
    if (!table) return;

    documents = getData("documents");

    table.innerHTML = documents.map(d => `
        <tr>
            <td>${escapeHTML(d.applicationId)}</td>
            <td>${escapeHTML(d.name)}</td>
            <td>${escapeHTML(d.date)}</td>
            <td>
                <button onclick="viewDocument(${d.id})">View</button>
                <button class="danger-btn" onclick="deleteDocument(${d.id})">Delete</button>
            </td>
        </tr>
    `).join("") || "<tr><td colspan='4'>No documents uploaded.</td></tr>";
}

function viewDocument(id) {
    const doc = getData("documents").find(d => d.id === id);
    if (!doc) return;

    const link = document.createElement("a");
    link.href = doc.data;
    link.download = doc.name;
    link.target = "_blank";
    link.click();
}

function deleteDocument(id) {
    if (!confirm("Delete this document?")) return;

    documents = getData("documents").filter(d => d.id !== id);
    saveData("documents", documents);
    displayDocuments();
}

function loadReports() {
    const total = document.getElementById("reportTotal");
    if (!total) return;

    refreshData();

    const approved = applications.filter(a => a.status === "Approved").length;

    total.textContent = applications.length;

    document.getElementById("approvalRate").textContent =
        (applications.length ? Math.round(approved / applications.length * 100) : 0) + "%";

    document.getElementById("reportPolicies").textContent = policies.length;

    const statuses = [
        "Submitted",
        "Under Review",
        "Pending",
        "Approved",
        "Declined",
        "More Info Required"
    ];

    document.getElementById("reportChart").innerHTML =
        statuses.map(status => {
            const count = applications.filter(a => a.status === status).length;

            return `
                <div class="report-bar">
                    <p><span>${status}</span><strong>${count}</strong></p>
                    <div class="bar">
                        <span style="width:${applications.length ?
                            count / applications.length * 100 : 0}%"></span>
                    </div>
                </div>
            `;
        }).join("");

    const risks = ["Low", "Medium", "High", "Critical"];

    document.getElementById("reportRisk").innerHTML =
        risks.map(risk => {
            const count = applications.filter(a => a.risk === risk).length;

            return `
                <div class="report-bar">
                    <p><span>${risk} Risk</span><strong>${count}</strong></p>
                    <div class="bar">
                        <span style="width:${applications.length ?
                            count / applications.length * 100 : 0}%"></span>
                    </div>
                </div>
            `;
        }).join("");
}

function exportReport() {
    refreshData();

    const rows = [
        ["Application ID", "Applicant", "Email", "Insurance Type",
         "Age", "Income", "Coverage", "Risk Score", "Risk Level", "Status"]
    ];

    applications.forEach(a => {
        rows.push([
            a.id, a.name, a.email, a.type,
            a.age, a.income, a.coverage,
            a.score, a.risk, a.status
        ]);
    });

    const csv = rows.map(row =>
        row.map(value =>
            '"' + String(value ?? "").replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "UnderwritePro_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
}
document.addEventListener("DOMContentLoaded", function() {

    refreshData();

    loadDashboard();

    displayApplications();
    displayRiskTable();
    displayGuidelines();
    displayDecisions();
    displayPolicies();
    displayDocuments();
    loadReports();

    populateSelect("riskApplication");
    populateSelect("decisionApplication");
    populateSelect("policyApplication", true);
    populateSelect("documentApplication");

});
