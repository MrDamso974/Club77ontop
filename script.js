const STORAGE_KEY = "le77_nightclub_data_v4";
const SECURITY_HOURLY_RATE = 30000;

const roleLabels = {
  patron: "Patron",
  copatron: "Co-patron",
  barman: "Barman",
  danceuse: "Danseuse",
  securite: "Agent sécurité",
  runneur: "Runneur",
};

let state = loadState();
let currentUser = null;

// Pages
const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");

// Session
const sessionBox = document.getElementById("sessionBox");
const sessionUser = document.getElementById("sessionUser");
const logoutBtn = document.getElementById("logoutBtn");

// Login
const loginForm = document.getElementById("loginForm");

// Alert
const alertBox = document.getElementById("alertBox");

// Header dashboard
const dashboardTitle = document.getElementById("dashboardTitle");
const dashboardSubtitle = document.getElementById("dashboardSubtitle");
const roleBadge = document.getElementById("roleBadge");

// Sections user
const adminNavSection = document.getElementById("adminNavSection");
const barmanSection = document.getElementById("barmanSection");
const danceuseSection = document.getElementById("danceuseSection");
const securiteSection = document.getElementById("securiteSection");
const runneurSection = document.getElementById("runneurSection");

// Admin tabs
const adminTabs = document.querySelectorAll(".admin-tab");
const tabButtons = document.querySelectorAll(".tab-btn");

// Forms
const userForm = document.getElementById("userForm");
const saleForm = document.getElementById("saleForm");
const danceForm = document.getElementById("danceForm");
const securityForm = document.getElementById("securityForm");

// Reset buttons
const resetAllDataBtn = document.getElementById("resetAllDataBtn");
const resetSalesBtn = document.getElementById("resetSalesBtn");
const resetDancesBtn = document.getElementById("resetDancesBtn");
const resetSecurityBtn = document.getElementById("resetSecurityBtn");
const resetUsersBtn = document.getElementById("resetUsersBtn");
const resetHistorySourceBtn = document.getElementById("resetHistorySourceBtn");

setToday("saleDate");
setToday("danceDate");
setToday("securityDate");

loginForm.addEventListener("submit", handleLogin);
logoutBtn.addEventListener("click", handleLogout);

if (userForm) userForm.addEventListener("submit", handleAddUser);
if (saleForm) saleForm.addEventListener("submit", handleAddSale);
if (danceForm) danceForm.addEventListener("submit", handleAddDance);
if (securityForm) securityForm.addEventListener("submit", handleAddSecurity);

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchAdminTab(btn.dataset.tab));
});

if (resetAllDataBtn) resetAllDataBtn.addEventListener("click", resetAllData);
if (resetSalesBtn) resetSalesBtn.addEventListener("click", resetSales);
if (resetDancesBtn) resetDancesBtn.addEventListener("click", resetDances);
if (resetSecurityBtn) resetSecurityBtn.addEventListener("click", resetSecurity);
if (resetUsersBtn) resetUsersBtn.addEventListener("click", resetUsers);
if (resetHistorySourceBtn) resetHistorySourceBtn.addEventListener("click", resetHistorySource);

renderApp();

function createDefaultState() {
  return {
    users: [
      {
        id: makeId(),
        username: "patron77",
        password: "admin77",
        role: "patron",
      },
    ],
    sales: [],
    dances: [],
    securityLogs: [],
  };
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    const initial = createDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    const initial = createDefaultState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function setToday(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.value = new Date().toISOString().split("T")[0];
}

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString("fr-FR")} FCFA`;
}

function showAlert(message, type = "success") {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
  alertBox.classList.remove("hidden");

  setTimeout(() => {
    alertBox.classList.add("hidden");
  }, 3000);
}

function isAdmin(role) {
  return role === "patron" || role === "copatron";
}

function handleLogin(event) {
  event.preventDefault();

  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  const user = state.users.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    showAlert("Nom d'utilisateur ou mot de passe incorrect.", "error");
    return;
  }

  currentUser = user;
  loginForm.reset();
  renderApp();
  showAlert(`Bienvenue ${user.username}`);
}

function handleLogout() {
  currentUser = null;
  renderApp();
  showAlert("Déconnexion réussie.");
}

function renderApp() {
  if (!currentUser) {
    loginPage.classList.remove("hidden");
    dashboardPage.classList.add("hidden");
    sessionBox.classList.add("hidden");
    return;
  }

  loginPage.classList.add("hidden");
  dashboardPage.classList.remove("hidden");
  sessionBox.classList.remove("hidden");

  sessionUser.textContent = `${currentUser.username} • ${roleLabels[currentUser.role]}`;
  dashboardTitle.textContent = `Bienvenue ${currentUser.username}`;
  dashboardSubtitle.textContent = `Accès : ${roleLabels[currentUser.role]}`;
  roleBadge.textContent = roleLabels[currentUser.role];

  hideAllSections();

  if (isAdmin(currentUser.role)) {
    adminNavSection.classList.remove("hidden");
    switchAdminTab("overviewTab");
    renderUsersTable();
    renderOverview();
    renderHistory();
  }

  if (currentUser.role === "barman") {
    barmanSection.classList.remove("hidden");
    renderMySales();
  }

  if (currentUser.role === "danceuse") {
    danceuseSection.classList.remove("hidden");
    renderMyDances();
  }

  if (currentUser.role === "securite") {
    securiteSection.classList.remove("hidden");
    renderMySecurity();
  }

  if (currentUser.role === "runneur") {
    runneurSection.classList.remove("hidden");
  }
}

function hideAllSections() {
  adminNavSection.classList.add("hidden");
  adminTabs.forEach((tab) => tab.classList.add("hidden"));
  barmanSection.classList.add("hidden");
  danceuseSection.classList.add("hidden");
  securiteSection.classList.add("hidden");
  runneurSection.classList.add("hidden");
}

function switchAdminTab(tabId) {
  adminTabs.forEach((tab) => tab.classList.add("hidden"));
  tabButtons.forEach((btn) => btn.classList.remove("active"));

  const target = document.getElementById(tabId);
  if (target) target.classList.remove("hidden");

  const activeBtn = [...tabButtons].find((btn) => btn.dataset.tab === tabId);
  if (activeBtn) activeBtn.classList.add("active");

  renderOverview();
  renderUsersTable();
  renderHistory();
}

// USER MANAGEMENT
function handleAddUser(event) {
  event.preventDefault();

  if (!isAdmin(currentUser.role)) return;

  const username = document.getElementById("newUsername").value.trim();
  const password = document.getElementById("newPassword").value.trim();
  const role = document.getElementById("newRole").value;

  if (!username || !password || !role) {
    showAlert("Merci de remplir tous les champs.", "error");
    return;
  }

  const alreadyExists = state.users.some(
    (user) => user.username.toLowerCase() === username.toLowerCase()
  );

  if (alreadyExists) {
    showAlert("Ce nom d'utilisateur existe déjà.", "error");
    return;
  }

  state.users.push({
    id: makeId(),
    username,
    password,
    role,
  });

  saveState();
  userForm.reset();
  renderUsersTable();
  showAlert("Utilisateur ajouté avec succès.");
}

function renderUsersTable() {
  const tbody = document.getElementById("usersTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";

  state.users.forEach((user) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${user.username}</td>
      <td>${roleLabels[user.role] || user.role}</td>
      <td>${user.password}</td>
      <td>
        ${
          user.username === "patron77"
            ? `<span>Compte principal</span>`
            : `<button class="btn btn-danger btn-sm" onclick="deleteUser('${user.id}')">Supprimer</button>`
        }
      </td>
    `;

    tbody.appendChild(tr);
  });
}

function deleteUser(userId) {
  if (!isAdmin(currentUser.role)) return;

  const user = state.users.find((u) => u.id === userId);
  if (!user) return;

  state.users = state.users.filter((u) => u.id !== userId);
  state.sales = state.sales.filter((sale) => sale.username !== user.username);
  state.dances = state.dances.filter((dance) => dance.username !== user.username);
  state.securityLogs = state.securityLogs.filter((log) => log.username !== user.username);

  saveState();
  renderUsersTable();
  renderOverview();
  renderHistory();
  showAlert("Utilisateur supprimé.");
}

function resetUsers() {
  if (!isAdmin(currentUser.role)) return;
  const keepMainAdmin = state.users.find((u) => u.username === "patron77");
  state.users = keepMainAdmin ? [keepMainAdmin] : [];
  state.sales = [];
  state.dances = [];
  state.securityLogs = [];
  saveState();
  renderUsersTable();
  renderOverview();
  renderHistory();
  showAlert("Utilisateurs secondaires supprimés.");
}

// SALES
function handleAddSale(event) {
  event.preventDefault();

  if (currentUser.role !== "barman") return;

  const reason = document.getElementById("saleReason").value.trim();
  const amount = Number(document.getElementById("saleAmount").value);
  const date = document.getElementById("saleDate").value;
  const time = document.getElementById("saleTime").value;

  if (!reason || !amount || !date || !time) {
    showAlert("Merci de remplir tous les champs.", "error");
    return;
  }

  state.sales.push({
    id: makeId(),
    username: currentUser.username,
    reason,
    amount,
    date,
    time,
  });

  saveState();
  saleForm.reset();
  setToday("saleDate");
  renderMySales();
  showAlert("Vente enregistrée.");
}

function renderMySales() {
  const tbody = document.getElementById("mySalesTableBody");
  const mySales = state.sales.filter((sale) => sale.username === currentUser.username);

  tbody.innerHTML = "";

  if (mySales.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">Aucune vente enregistrée</td></tr>`;
  } else {
    mySales.forEach((sale) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${sale.date}</td>
        <td>${sale.time}</td>
        <td>${sale.reason}</td>
        <td>${formatMoney(sale.amount)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteSale('${sale.id}')">Supprimer</button></td>
      `;
      tbody.appendChild(tr);
    });
  }

  const total = mySales.reduce((sum, sale) => sum + Number(sale.amount), 0);
  document.getElementById("mySalesTotal").textContent = formatMoney(total);
  document.getElementById("mySalesCount").textContent = mySales.length;
}

function deleteSale(saleId) {
  const sale = state.sales.find((item) => item.id === saleId);
  if (!sale) return;

  if (!isAdmin(currentUser.role) && sale.username !== currentUser.username) return;

  state.sales = state.sales.filter((item) => item.id !== saleId);
  saveState();

  if (currentUser.role === "barman") renderMySales();
  if (isAdmin(currentUser.role)) {
    renderOverview();
    renderHistory();
  }

  showAlert("Vente supprimée.");
}

function resetSales() {
  if (!isAdmin(currentUser.role)) return;
  state.sales = [];
  saveState();
  renderOverview();
  renderHistory();
  showAlert("Toutes les ventes barman ont été supprimées.");
}

// DANCES
function handleAddDance(event) {
  event.preventDefault();

  if (currentUser.role !== "danceuse") return;

  const type = document.getElementById("danceType").value.trim();
  const reason = document.getElementById("danceReason").value.trim();
  const amount = Number(document.getElementById("danceAmount").value);
  const date = document.getElementById("danceDate").value;
  const time = document.getElementById("danceTime").value;

  if (!type || !reason || !amount || !date || !time) {
    showAlert("Merci de remplir tous les champs.", "error");
    return;
  }

  state.dances.push({
    id: makeId(),
    username: currentUser.username,
    type,
    reason,
    amount,
    date,
    time,
  });

  saveState();
  danceForm.reset();
  setToday("danceDate");
  renderMyDances();
  showAlert("Prestation enregistrée.");
}

function renderMyDances() {
  const tbody = document.getElementById("myDanceTableBody");
  const myDances = state.dances.filter((dance) => dance.username === currentUser.username);

  tbody.innerHTML = "";

  if (myDances.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">Aucune prestation enregistrée</td></tr>`;
  } else {
    myDances.forEach((dance) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${dance.date}</td>
        <td>${dance.time}</td>
        <td>${dance.type}</td>
        <td>${dance.reason}</td>
        <td>${formatMoney(dance.amount)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteDance('${dance.id}')">Supprimer</button></td>
      `;
      tbody.appendChild(tr);
    });
  }

  const total = myDances.reduce((sum, dance) => sum + Number(dance.amount), 0);
  document.getElementById("myDanceTotal").textContent = formatMoney(total);
  document.getElementById("myDanceCount").textContent = myDances.length;
}

function deleteDance(danceId) {
  const dance = state.dances.find((item) => item.id === danceId);
  if (!dance) return;

  if (!isAdmin(currentUser.role) && dance.username !== currentUser.username) return;

  state.dances = state.dances.filter((item) => item.id !== danceId);
  saveState();

  if (currentUser.role === "danceuse") renderMyDances();
  if (isAdmin(currentUser.role)) {
    renderOverview();
    renderHistory();
  }

  showAlert("Prestation supprimée.");
}

function resetDances() {
  if (!isAdmin(currentUser.role)) return;
  state.dances = [];
  saveState();
  renderOverview();
  renderHistory();
  showAlert("Toutes les prestations danseuse ont été supprimées.");
}

// SECURITY
function handleAddSecurity(event) {
  event.preventDefault();

  if (currentUser.role !== "securite") return;

  const date = document.getElementById("securityDate").value;
  const start = document.getElementById("securityStart").value;
  const end = document.getElementById("securityEnd").value;

  if (!date || !start || !end) {
    showAlert("Merci de remplir tous les champs.", "error");
    return;
  }

  const hours = calculateHours(start, end);

  if (hours <= 0) {
    showAlert("Heure de fin invalide.", "error");
    return;
  }

  const amount = hours * SECURITY_HOURLY_RATE;

  state.securityLogs.push({
    id: makeId(),
    username: currentUser.username,
    date,
    start,
    end,
    hours,
    amount,
  });

  saveState();
  securityForm.reset();
  setToday("securityDate");
  renderMySecurity();
  showAlert("Pointeuse enregistrée.");
}

function calculateHours(start, end) {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);

  const startMinutes = sh * 60 + sm;
  const endMinutes = eh * 60 + em;

  return (endMinutes - startMinutes) / 60;
}

function renderMySecurity() {
  const tbody = document.getElementById("mySecurityTableBody");
  const myLogs = state.securityLogs.filter((log) => log.username === currentUser.username);

  tbody.innerHTML = "";

  if (myLogs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">Aucune pointeuse enregistrée</td></tr>`;
  } else {
    myLogs.forEach((log) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${log.date}</td>
        <td>${log.start}</td>
        <td>${log.end}</td>
        <td>${Number(log.hours).toFixed(2)} h</td>
        <td>${formatMoney(log.amount)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="deleteSecurity('${log.id}')">Supprimer</button></td>
      `;
      tbody.appendChild(tr);
    });
  }

  const totalHours = myLogs.reduce((sum, log) => sum + Number(log.hours), 0);
  const totalPay = myLogs.reduce((sum, log) => sum + Number(log.amount), 0);

  document.getElementById("mySecurityHours").textContent = `${totalHours.toFixed(2)} h`;
  document.getElementById("mySecurityPay").textContent = formatMoney(totalPay);
}

function deleteSecurity(logId) {
  const log = state.securityLogs.find((item) => item.id === logId);
  if (!log) return;

  if (!isAdmin(currentUser.role) && log.username !== currentUser.username) return;

  state.securityLogs = state.securityLogs.filter((item) => item.id !== logId);
  saveState();

  if (currentUser.role === "securite") renderMySecurity();
  if (isAdmin(currentUser.role)) renderOverview();

  showAlert("Pointeuse supprimée.");
}

function resetSecurity() {
  if (!isAdmin(currentUser.role)) return;
  state.securityLogs = [];
  saveState();
  renderOverview();
  showAlert("Toute la pointeuse sécurité a été supprimée.");
}

// OVERVIEW
function renderOverview() {
  const totalSales = state.sales.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalDances = state.dances.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalSecurity = state.securityLogs.reduce((sum, item) => sum + Number(item.amount), 0);
  const revenueTotal = totalSales + totalDances;

  const globalRevenue = document.getElementById("globalRevenue");
  const globalBarRevenue = document.getElementById("globalBarRevenue");
  const globalDanceRevenue = document.getElementById("globalDanceRevenue");
  const globalSecurityPay = document.getElementById("globalSecurityPay");

  if (globalRevenue) globalRevenue.textContent = formatMoney(revenueTotal);
  if (globalBarRevenue) globalBarRevenue.textContent = formatMoney(totalSales);
  if (globalDanceRevenue) globalDanceRevenue.textContent = formatMoney(totalDances);
  if (globalSecurityPay) globalSecurityPay.textContent = formatMoney(totalSecurity);

  renderRevenueByRole("barmanRevenueTable", "barman", state.sales);
  renderRevenueByRole("danceRevenueTable", "danceuse", state.dances);
  renderAllSales();
  renderAllDances();
  renderAllSecurity();
}

function renderRevenueByRole(targetId, role, records) {
  const tbody = document.getElementById(targetId);
  if (!tbody) return;

  tbody.innerHTML = "";

  const users = state.users.filter((user) => user.role === role);

  if (users.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3">Aucun utilisateur</td></tr>`;
    return;
  }

  users.forEach((user) => {
    const userRecords = records.filter((record) => record.username === user.username);
    const total = userRecords.reduce((sum, record) => sum + Number(record.amount), 0);
    const count = userRecords.length;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${user.username}</td>
      <td>${count}</td>
      <td>${formatMoney(total)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAllSales() {
  const tbody = document.getElementById("allSalesTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (state.sales.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">Aucune vente enregistrée</td></tr>`;
    return;
  }

  state.sales.forEach((sale) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${sale.username}</td>
      <td>${sale.date}</td>
      <td>${sale.time}</td>
      <td>${sale.reason}</td>
      <td>${formatMoney(sale.amount)}</td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteSale('${sale.id}')">Supprimer</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAllDances() {
  const tbody = document.getElementById("allDanceTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (state.dances.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7">Aucune prestation enregistrée</td></tr>`;
    return;
  }

  state.dances.forEach((dance) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${dance.username}</td>
      <td>${dance.date}</td>
      <td>${dance.time}</td>
      <td>${dance.type}</td>
      <td>${dance.reason}</td>
      <td>${formatMoney(dance.amount)}</td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteDance('${dance.id}')">Supprimer</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderAllSecurity() {
  const tbody = document.getElementById("allSecurityTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (state.securityLogs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7">Aucune pointeuse enregistrée</td></tr>`;
    return;
  }

  state.securityLogs.forEach((log) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${log.username}</td>
      <td>${log.date}</td>
      <td>${log.start}</td>
      <td>${log.end}</td>
      <td>${Number(log.hours).toFixed(2)} h</td>
      <td>${formatMoney(log.amount)}</td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteSecurity('${log.id}')">Supprimer</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// HISTORY
function getWeekKey(dateString) {
  const date = new Date(dateString);
  if (isNaN(date)) return "Semaine inconnue";

  const tempDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tempDate.getUTCDay() || 7;
  tempDate.setUTCDate(tempDate.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tempDate.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((tempDate - yearStart) / 86400000) + 1) / 7);

  return `${tempDate.getUTCFullYear()} - Semaine ${weekNo}`;
}

function renderHistory() {
  const tbody = document.getElementById("historyTableBody");
  if (!tbody) return;

  const grouped = {};

  state.sales.forEach((sale) => {
    const week = getWeekKey(sale.date);
    if (!grouped[week]) grouped[week] = { sales: 0, dances: 0 };
    grouped[week].sales += Number(sale.amount);
  });

  state.dances.forEach((dance) => {
    const week = getWeekKey(dance.date);
    if (!grouped[week]) grouped[week] = { sales: 0, dances: 0 };
    grouped[week].dances += Number(dance.amount);
  });

  tbody.innerHTML = "";

  const weeks = Object.keys(grouped).sort().reverse();

  if (weeks.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4">Aucun historique disponible</td></tr>`;
    return;
  }

  weeks.forEach((week) => {
    const totalSales = grouped[week].sales;
    const totalDances = grouped[week].dances;
    const total = totalSales + totalDances;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${week}</td>
      <td>${formatMoney(totalSales)}</td>
      <td>${formatMoney(totalDances)}</td>
      <td>${formatMoney(total)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function resetHistorySource() {
  if (!isAdmin(currentUser.role)) return;
  state.sales = [];
  state.dances = [];
  saveState();
  renderOverview();
  renderHistory();
  showAlert("Historique du chiffre d'affaire supprimé.");
}

// GLOBAL RESET
function resetAllData() {
  if (!isAdmin(currentUser.role)) return;
  state.sales = [];
  state.dances = [];
  state.securityLogs = [];
  saveState();
  renderOverview();
  renderHistory();
  showAlert("Toutes les données ont été supprimées.");
}