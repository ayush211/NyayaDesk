// Initial Seed Data
const defaultClients = [
  {
    id: 101,
    name: "Rahul Verma",
    email: "rahul.verma@example.com",
    phone: "+91 9876543210",
    dob: "1986-05-15",
    gender: "Male",
    address: "42 Marine Drive, Mumbai, MH 400020",
    occupation: "Business Owner",
    annual_income: 1500000,
    nominee: "Ananya Verma",
    kyc_status: "Verified",
    risk_profile: "Medium",
    risk_score: 35,
    reg_date: "2026-11-10",
    recommended_policy: "LIC Jeevan Amar (Term Plan) + Health Shield"
  },
  {
    id: 102,
    name: "Sneha Patel",
    email: "sneha.patel@example.com",
    phone: "+91 9876543211",
    dob: "1992-08-20",
    gender: "Female",
    address: "18 Connaught Place, New Delhi, DL 110001",
    occupation: "Software Architect",
    annual_income: 1850000,
    nominee: "Rohan Patel",
    kyc_status: "Under Review",
    risk_profile: "Low",
    risk_score: 10,
    reg_date: "2026-11-14",
    recommended_policy: "LIC Tech Term + Wealth Plus ULIP"
  },
  {
    id: 103,
    name: "Vikram Singh",
    email: "vikram.singh@example.com",
    phone: "+91 9811223344",
    dob: "1978-02-11",
    gender: "Male",
    address: "77 Gomti Nagar, Lucknow, UP 226010",
    occupation: "Civil Contractor",
    annual_income: 950000,
    nominee: "Meera Singh",
    kyc_status: "Pending",
    risk_profile: "High",
    risk_score: 60,
    reg_date: "2026-11-18",
    recommended_policy: "LIC Jeevan Labh + Accidental Benefit Rider"
  }
];

const defaultDocs = [
  { id: 1, client_id: 101, doc_type: "ID Proof (Aadhaar/PAN)", file_name: "rahul_pan.pdf", upload_date: "2026-11-10", status: "Verified" },
  { id: 2, client_id: 101, doc_type: "Address Proof", file_name: "rahul_electricity.pdf", upload_date: "2026-11-10", status: "Verified" },
  { id: 3, client_id: 101, doc_type: "Income Proof", file_name: "rahul_itr_2026.pdf", upload_date: "2026-11-11", status: "Verified" },
  { id: 4, client_id: 102, doc_type: "ID Proof (Aadhaar/PAN)", file_name: "sneha_aadhaar.jpg", upload_date: "2026-11-14", status: "Under Review" }
];

let clients = JSON.parse(localStorage.getItem("onboardpro_clients")) || defaultClients;
let documents = JSON.parse(localStorage.getItem("onboardpro_docs")) || defaultDocs;
let activities = JSON.parse(localStorage.getItem("onboardpro_activities")) || [
  { text: "Rahul Verma's KYC verified by Admin", time: "2 hours ago" },
  { text: "Sneha Patel uploaded Aadhaar Card", time: "5 hours ago" },
  { text: "New client Vikram Singh registered", time: "1 day ago" }
];

let kycChartInstance = null;

function saveData() {
  localStorage.setItem("onboardpro_clients", JSON.stringify(clients));
  localStorage.setItem("onboardpro_docs", JSON.stringify(documents));
  localStorage.setItem("onboardpro_activities", JSON.stringify(activities));
}

function logActivity(text) {
  activities.unshift({ text, time: "Just now" });
  if (activities.length > 8) activities.pop();
  saveData();
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

// Navigation Logic
function navigateTo(targetId) {
  document.querySelectorAll(".page-section").forEach(sec => sec.classList.remove("active"));
  document.querySelectorAll(".nav-links a").forEach(link => link.classList.remove("active"));

  const targetSection = document.getElementById(targetId);
  const activeLink = document.querySelector(`.nav-links a[data-target="${targetId}"]`);
  if (targetSection) targetSection.classList.add("active");
  if (activeLink) {
    activeLink.classList.add("active");
    document.getElementById("page-title").textContent = activeLink.textContent.trim();
  }

  document.getElementById("sidebar").classList.remove("open");
  refreshAllViews();
}

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    navigateTo(link.dataset.target);
  });
});

// Mobile Sidebar & Dark Mode
document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.add("open");
});
document.getElementById("close-sidebar").addEventListener("click", () => {
  document.getElementById("sidebar").classList.remove("open");
});
document.getElementById("theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});

// Auth Role Switching
const authModal = document.getElementById("auth-modal");
document.getElementById("open-auth-btn").addEventListener("click", () => authModal.classList.remove("hidden"));
document.getElementById("auth-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("auth-role").value;
  const name = document.getElementById("auth-name").value;
  document.getElementById("current-user-display").textContent = `${name} (${role})`;
  authModal.classList.add("hidden");
  showToast(`Switched workspace to ${role} view`);
});

// 1. Dashboard Rendering
function renderDashboard() {
  const total = clients.length;
  const verified = clients.filter(c => c.kyc_status === "Verified").length;
  const pending = clients.filter(c => c.kyc_status === "Pending" || c.kyc_status === "Under Review").length;
  const rate = total ? Math.round((verified / total) * 100) : 0;

  document.getElementById("stat-total-clients").textContent = total;
  document.getElementById("stat-verified-kyc").textContent = verified;
  document.getElementById("stat-pending-kyc").textContent = pending;
  document.getElementById("stat-completion-rate").textContent = `${rate}%`;

  const feed = document.getElementById("activity-feed");
  feed.innerHTML = activities.map(a => `<li><span>${a.text}</span><small style="color:var(--text-muted)">${a.time}</small></li>`).join("");

  // Chart.js KYC Distribution
  const counts = {
    Verified: verified,
    Pending: clients.filter(c => c.kyc_status === "Pending").length,
    "Under Review": clients.filter(c => c.kyc_status === "Under Review").length,
    Incomplete: clients.filter(c => c.kyc_status === "Incomplete").length,
    Rejected: clients.filter(c => c.kyc_status === "Rejected").length
  };

  const ctx = document.getElementById("kycChart").getContext("2d");
  if (kycChartInstance) kycChartInstance.destroy();
  kycChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: ["#10b981", "#f59e0b", "#0891B2", "#64748b", "#ef4444"]
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

// 2. Client Registration & Edit (CRUD)
document.getElementById("client-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("edit-client-id").value;
  const clientData = {
    name: document.getElementById("c-name").value,
    email: document.getElementById("c-email").value,
    phone: document.getElementById("c-phone").value,
    dob: document.getElementById("c-dob").value,
    gender: document.getElementById("c-gender").value,
    occupation: document.getElementById("c-occupation").value,
    annual_income: Number(document.getElementById("c-income").value),
    nominee: document.getElementById("c-nominee").value,
    address: document.getElementById("c-address").value
  };

  if (editId) {
    const idx = clients.findIndex(c => c.id === Number(editId));
    if (idx !== -1) {
      clients[idx] = { ...clients[idx], ...clientData };
      logActivity(`Updated client profile: ${clientData.name}`);
      showToast("Client profile updated successfully!");
    }
    resetRegForm();
  } else {
    const newClient = {
      id: Date.now(),
      ...clientData,
      kyc_status: "Pending",
      risk_profile: "Low",
      risk_score: 15,
      reg_date: new Date().toISOString().split("T")[0],
      recommended_policy: "LIC New Jeevan Anand"
    };
    clients.push(newClient);
    logActivity(`Registered new client: ${newClient.name}`);
    showToast("New client registered!");
    e.target.reset();
  }
  saveData();
  navigateTo("clients");
});

function editClient(id) {
  const c = clients.find(item => item.id === id);
  if (!c) return;
  document.getElementById("edit-client-id").value = c.id;
  document.getElementById("c-name").value = c.name;
  document.getElementById("c-email").value = c.email;
  document.getElementById("c-phone").value = c.phone;
  document.getElementById("c-dob").value = c.dob;
  document.getElementById("c-gender").value = c.gender;
  document.getElementById("c-occupation").value = c.occupation;
  document.getElementById("c-income").value = c.annual_income;
  document.getElementById("c-nominee").value = c.nominee;
  document.getElementById("c-address").value = c.address;

  document.getElementById("reg-form-title").textContent = `Edit Client: ${c.name}`;
  document.getElementById("reg-submit-btn").innerHTML = `<i class="fas fa-save"></i> Update Client`;
  document.getElementById("reg-cancel-btn").classList.remove("hidden");
  navigateTo("register");
}

function resetRegForm() {
  document.getElementById("client-form").reset();
  document.getElementById("edit-client-id").value = "";
  document.getElementById("reg-form-title").textContent = "Register New Insurance Client";
  document.getElementById("reg-submit-btn").innerHTML = `<i class="fas fa-save"></i> Save Client Profile`;
  document.getElementById("reg-cancel-btn").classList.add("hidden");
}

document.getElementById("reg-cancel-btn").addEventListener("click", resetRegForm);

function deleteClient(id) {
  if (!confirm("Delete this client and all associated records?")) return;
  const target = clients.find(c => c.id === id);
  clients = clients.filter(c => c.id !== id);
  documents = documents.filter(d => d.client_id !== id);
  if (target) logActivity(`Deleted client record: ${target.name}`);
  saveData();
  refreshAllViews();
  showToast("Client deleted");
}

// 3. KYC Verification
function getBadgeClass(val) {
  const key = val.toLowerCase().replace(/\s+/g, "-");
  if (key === "verified" || key === "low") return "badge-verified";
  if (key === "pending" || key === "medium") return "badge-pending";
  if (key === "under-review" || key === "high") return "badge-review";
  return "badge-rejected";
}

function renderKycTable() {
  const tbody = document.getElementById("kyc-table-body");
  tbody.innerHTML = clients.map(c => {
    const cDocs = documents.filter(d => d.client_id === c.id);
    const hasId = cDocs.some(d => d.doc_type.includes("ID Proof")) ? "✅ Uploaded" : "❌ Missing";
    const hasAddr = cDocs.some(d => d.doc_type.includes("Address")) ? "✅ Uploaded" : "❌ Missing";
    const hasInc = cDocs.some(d => d.doc_type.includes("Income")) ? "✅ Uploaded" : "❌ Missing";

    return `
      <tr>
        <td><strong>${c.name}</strong><br><small>${c.email}</small></td>
        <td>${hasId}</td>
        <td>${hasAddr}</td>
        <td>${hasInc}</td>
        <td><span class="badge ${getBadgeClass(c.kyc_status)}">${c.kyc_status}</span></td>
        <td>
          <select onchange="updateKycStatus(${c.id}, this.value)">
            ${["Pending", "Under Review", "Verified", "Incomplete", "Rejected"].map(st =>
              `<option value="${st}" ${c.kyc_status === st ? "selected" : ""}>${st}</option>`
            ).join("")}
          </select>
        </td>
      </tr>
    `;
  }).join("");
}

function updateKycStatus(clientId, newStatus) {
  const c = clients.find(item => item.id === clientId);
  if (!c) return;
  c.kyc_status = newStatus;
  logActivity(`KYC status for ${c.name} changed to ${newStatus}`);
  saveData();
  refreshAllViews();
  showToast(`KYC updated to ${newStatus}`);
}

// 4. Document Collection
document.getElementById("doc-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const clientId = Number(document.getElementById("doc-client-select").value);
  const docType = document.getElementById("doc-type").value;
  const fileInput = document.getElementById("doc-file");
  const fileName = fileInput.files[0] ? fileInput.files[0].name : "document_scan.pdf";

  documents.push({
    id: Date.now(),
    client_id: clientId,
    doc_type: docType,
    file_name: fileName,
    upload_date: new Date().toISOString().split("T")[0],
    status: "Verified"
  });

  const c = clients.find(item => item.id === clientId);
  if (c) logActivity(`Uploaded ${docType} for ${c.name}`);
  saveData();
  e.target.reset();
  refreshAllViews();
  showToast("Document uploaded successfully!");
});

function renderDocuments() {
  const tbody = document.getElementById("doc-table-body");
  tbody.innerHTML = documents.map(d => {
    const c = clients.find(item => item.id === d.client_id);
    return `
      <tr>
        <td>${c ? c.name : "Unknown Client"}</td>
        <td>${d.doc_type}</td>
        <td><i class="fas fa-file-alt"></i> ${d.file_name}</td>
        <td>${d.upload_date}</td>
        <td><span class="badge badge-verified">${d.status}</span></td>
        <td><button class="btn btn-sm btn-danger" onclick="deleteDoc(${d.id})"><i class="fas fa-trash"></i></button></td>
      </tr>
    `;
  }).join("");
}

function deleteDoc(id) {
  documents = documents.filter(d => d.id !== id);
  saveData();
  refreshAllViews();
  showToast("Document removed");
}

// 5. Risk Assessment
document.getElementById("risk-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const clientId = Number(document.getElementById("risk-client-select").value);
  const c = clients.find(item => item.id === clientId);
  if (!c) return;

  const age = new Date().getFullYear() - new Date(c.dob).getFullYear();
  let score = Number(document.getElementById("risk-smoking").value) +
              Number(document.getElementById("risk-medical").value) +
              Number(document.getElementById("risk-hazard").value);

  if (age > 50) score += 20;
  else if (age > 35) score += 10;

  let level = "Low";
  if (score >= 70) level = "Very High";
  else if (score >= 45) level = "High";
  else if (score >= 25) level = "Medium";

  c.risk_score = score;
  c.risk_profile = level;
  logActivity(`Risk assessment completed for ${c.name}: ${level} Risk (${score}/100)`);
  saveData();

  const resBox = document.getElementById("risk-result-box");
  resBox.classList.remove("hidden");
  resBox.innerHTML = `
    <div class="detail-box mt-20">
      <h4>Assessment Result for ${c.name}</h4>
      <p class="mt-20">Calculated Risk Score: <strong>${score} / 100</strong></p>
      <p>Assigned Risk Tier: <span class="badge ${getBadgeClass(level)}">${level} Risk</span></p>
    </div>
  `;
  refreshAllViews();
  showToast("Risk profile updated!");
});

// 6. Policy Recommendations
function renderRecommendations() {
  const clientId = Number(document.getElementById("rec-client-select").value);
  const c = clients.find(item => item.id === clientId) || clients[0];
  if (!c) return;

  const plans = [];
  if (c.annual_income >= 1000000) {
    plans.push({
      title: "LIC Tech Term / Jeevan Amar",
      cover: "₹1.5 Crore Sum Assured",
      reason: `High income bracket (₹${c.annual_income.toLocaleString()}) qualifies for maximum life cover at low premiums.`
    });
  } else {
    plans.push({
      title: "LIC New Jeevan Anand",
      cover: "₹25 Lakh Endowment + Bonus",
      reason: "Balanced dual protection with guaranteed maturity savings."
    });
  }

  if (c.risk_profile === "High" || c.risk_profile === "Very High") {
    plans.push({
      title: "LIC Jeevan Arogya + Critical Illness Rider",
      cover: "₹15 Lakh Health & Hospitalization",
      reason: `Tailored for ${c.risk_profile} Risk profile to safeguard against medical emergencies.`
    });
  } else {
    plans.push({
      title: "LIC SIIP (Wealth Creation ULIP)",
      cover: "Market-Linked Growth + Life Cover",
      reason: `Ideal for ${c.risk_profile} Risk profile seeking long-term tax-free wealth compounding.`
    });
  }

  c.recommended_policy = plans[0].title;
  saveData();

  document.getElementById("recommendations-grid").innerHTML = plans.map(p => `
    <div class="rec-card">
      <span class="badge badge-cyan">Recommended for ${c.name}</span>
      <h4 class="mt-20">${p.title}</h4>
      <p><strong>Coverage:</strong> ${p.cover}</p>
      <p class="mt-20" style="font-size:0.9rem;color:var(--text-muted)">${p.reason}</p>
      <button class="btn btn-primary btn-sm mt-20" onclick="showToast('Policy proposal sent to ${c.email}')">Assign Policy</button>
    </div>
  `).join("");
}

document.getElementById("generate-rec-btn").addEventListener("click", renderRecommendations);

// 7. Client Listing & Filtering
function renderClientsTable() {
  const search = document.getElementById("search-client").value.toLowerCase();
  const kycFilter = document.getElementById("filter-kyc").value;
  const riskFilter = document.getElementById("filter-risk").value;

  const filtered = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search) || c.email.toLowerCase().includes(search) || c.phone.includes(search);
    const matchesKyc = kycFilter === "ALL" || c.kyc_status === kycFilter;
    const matchesRisk = riskFilter === "ALL" || c.risk_profile === riskFilter;
    return matchesSearch && matchesKyc && matchesRisk;
  });

  document.getElementById("clients-table-body").innerHTML = filtered.map(c => `
    <tr>
      <td>#${c.id}</td>
      <td><strong>${c.name}</strong><br><small>${c.occupation}</small></td>
      <td>${c.email}<br><small>${c.phone}</small></td>
      <td>₹${Number(c.annual_income).toLocaleString()}</td>
      <td><span class="badge ${getBadgeClass(c.kyc_status)}">${c.kyc_status}</span></td>
      <td><span class="badge ${getBadgeClass(c.risk_profile)}">${c.risk_profile}</span></td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="viewClientDetail(${c.id})" title="View Profile"><i class="fas fa-eye"></i></button>
        <button class="btn btn-sm btn-secondary" onclick="editClient(${c.id})" title="Edit"><i class="fas fa-edit"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteClient(${c.id})" title="Delete"><i class="fas fa-trash"></i></button>
      </td>
    </tr>
  `).join("");
}

["search-client", "filter-kyc", "filter-risk"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderClientsTable);
});

// 8. Client Detail View
function viewClientDetail(id) {
  document.getElementById("detail-client-select").value = id;
  navigateTo("client-detail");
}

function renderClientDetail() {
  const select = document.getElementById("detail-client-select");
  const c = clients.find(item => item.id === Number(select.value)) || clients[0];
  if (!c) return;

  const cDocs = documents.filter(d => d.client_id === c.id);
  let progress = 25; // Registered
  if (cDocs.length > 0) progress += 25;
  if (c.risk_score) progress += 25;
  if (c.kyc_status === "Verified") progress += 25;

  document.getElementById("client-detail-content").innerHTML = `
    <div class="detail-box mb-20">
      <div style="display:flex;justify-content:space-between;">
        <strong>Onboarding Completion Progress</strong>
        <strong>${progress}%</strong>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill" style="width:${progress}%"></div>
      </div>
    </div>
    <div class="detail-grid">
      <div class="detail-box">
        <h4>Personal Details</h4>
        <p class="mt-20"><strong>Name:</strong> ${c.name}</p>
        <p><strong>DOB / Gender:</strong> ${c.dob} (${c.gender})</p>
        <p><strong>Phone:</strong> ${c.phone}</p>
        <p><strong>Email:</strong> ${c.email}</p>
        <p><strong>Address:</strong> ${c.address}</p>
      </div>
      <div class="detail-box">
        <h4>Financial & Risk Profile</h4>
        <p class="mt-20"><strong>Occupation:</strong> ${c.occupation}</p>
        <p><strong>Annual Income:</strong> ₹${Number(c.annual_income).toLocaleString()}</p>
        <p><strong>Nominee:</strong> ${c.nominee}</p>
        <p><strong>Risk Tier:</strong> <span class="badge ${getBadgeClass(c.risk_profile)}">${c.risk_profile} (${c.risk_score}/100)</span></p>
        <p><strong>Recommended Plan:</strong> ${c.recommended_policy}</p>
      </div>
      <div class="detail-box">
        <h4>KYC & Documents (${cDocs.length})</h4>
        <p class="mt-20"><strong>KYC Status:</strong> <span class="badge ${getBadgeClass(c.kyc_status)}">${c.kyc_status}</span></p>
        <ul style="margin-top:10px;padding-left:18px;">
          ${cDocs.length ? cDocs.map(d => `<li>${d.doc_type} (${d.file_name})</li>`).join("") : "<li>No documents uploaded yet.</li>"}
        </ul>
      </div>
    </div>
  `;
}

document.getElementById("detail-client-select").addEventListener("change", renderClientDetail);

// 9. Reports & CSV Export
function renderReports() {
  document.getElementById("report-table-body").innerHTML = clients.map(c => {
    const docCount = documents.filter(d => d.client_id === c.id).length;
    return `
      <tr>
        <td>${c.name}</td>
        <td>${c.reg_date}</td>
        <td>${docCount} file(s)</td>
        <td><span class="badge ${getBadgeClass(c.kyc_status)}">${c.kyc_status}</span></td>
        <td><span class="badge ${getBadgeClass(c.risk_profile)}">${c.risk_profile}</span></td>
        <td>${c.recommended_policy}</td>
      </tr>
    `;
  }).join("");
}

document.getElementById("export-csv-btn").addEventListener("click", () => {
  const headers = ["ID,Name,Email,Phone,Occupation,Annual Income,KYC Status,Risk Profile,Recommended Policy"];
  const rows = clients.map(c =>
    `${c.id},"${c.name}",${c.email},"${c.phone}","${c.occupation}",${c.annual_income},${c.kyc_status},${c.risk_profile},"${c.recommended_policy}"`
  );
  const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "OnboardPro_KYC_Report.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast("CSV Report downloaded!");
});

// Populate all dropdown selectors
function populateClientDropdowns() {
  const options = clients.map(c => `<option value="${c.id}">${c.name} (#${c.id})</option>`).join("");
  ["doc-client-select", "risk-client-select", "rec-client-select", "detail-client-select"].forEach(id => {
    const el = document.getElementById(id);
    const prev = el.value;
    el.innerHTML = options;
    if (prev && clients.some(c => c.id === Number(prev))) el.value = prev;
  });
}

function refreshAllViews() {
  populateClientDropdowns();
  renderDashboard();
  renderKycTable();
  renderDocuments();
  renderClientsTable();
  renderRecommendations();
  renderClientDetail();
  renderReports();
}

// Initial Boot
refreshAllViews();