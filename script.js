const API_BASE = "/api/employees";

const form = document.getElementById("employeeForm");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const resetFormBtn = document.getElementById("resetFormBtn");
const searchInput = document.getElementById("search");
const statusFilter = document.getElementById("filterStatus");
const sortBySelect = document.getElementById("sortBy");
const tableBody = document.getElementById("employeeTableBody");
const template = document.getElementById("employeeRowTemplate");
const themeToggle = document.getElementById("themeToggle");

// Stats elements
const totalEmployeesEl = document.getElementById("totalEmployees");
const activeEmployeesEl = document.getElementById("activeEmployees");
const onLeaveEmployeesEl = document.getElementById("onLeaveEmployees");
const avgSalaryEl = document.getElementById("avgSalary");

// Export buttons
const exportCSVBtn = document.getElementById("exportCSV");
const exportJSONBtn = document.getElementById("exportJSON");
const printReportBtn = document.getElementById("printReport");
const clearAllDataBtn = document.getElementById("clearAllData");

// Pagination
const paginationEl = document.getElementById("pagination");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const pageInfoEl = document.getElementById("pageInfo");

let employees = [];
let filteredEmployees = [];
let isEditing = false;
let editingId = null;
let isInitialLoad = true;
let currentPage = 1;
const itemsPerPage = 10;

init();

function init() {
  // Initialize theme
  initTheme();
  
  form.addEventListener("submit", handleSubmit);
  cancelEditBtn.addEventListener("click", () => {
    if (isEditing) {
      resetForm();
    }
  });
  resetFormBtn.addEventListener("click", resetForm);
  searchInput.addEventListener("input", handleFilterChange);
  statusFilter.addEventListener("change", handleFilterChange);
  sortBySelect.addEventListener("change", handleFilterChange);
  tableBody.addEventListener("click", handleTableClick);
  themeToggle.addEventListener("click", toggleTheme);
  
  // Export buttons
  exportCSVBtn.addEventListener("click", exportToCSV);
  exportJSONBtn.addEventListener("click", exportToJSON);
  printReportBtn.addEventListener("click", printReport);
  clearAllDataBtn.addEventListener("click", clearAllData);
  
  // Pagination
  prevPageBtn.addEventListener("click", () => changePage(-1));
  nextPageBtn.addEventListener("click", () => changePage(1));

  refreshEmployees();
}

async function handleSubmit(event) {
  event.preventDefault();
  const formData = getFormData();

  if (!formData) {
    return;
  }

  try {
    if (isEditing && editingId) {
      await updateEmployee(editingId, formData);
      showToast("Employee updated successfully! ✓", "success");
    } else {
      await addEmployee(formData);
      showToast("Employee added successfully! ✓", "success");
    }
    resetForm();
    await refreshEmployees();
  } catch (error) {
    console.error("Failed to submit employee form:", error);
    showToast(error.message || "Failed to save employee", "error");
  }
}

function handleTableClick(event) {
  const actionBtn = event.target.closest("[data-action]");
  if (!actionBtn) {
    return;
  }

  const row = actionBtn.closest("tr");
  const id = row?.dataset.id;

  if (!id) {
    return;
  }

  if (actionBtn.dataset.action === "edit") {
    startEdit(id);
  } else if (actionBtn.dataset.action === "delete") {
    confirmDelete(id);
  }
}

function handleFilterChange() {
  currentPage = 1;
  applyFiltersAndSort();
}

function getFormData() {
  const fields = ["name", "email", "department", "designation", "salary", "status"];
  const data = {};
  let valid = true;

  fields.forEach((field) => {
    const input = document.getElementById(field);
    const error = document.querySelector(`[data-error-for="${field}"]`);

    if (!input) {
      return;
    }

    input.value = input.value.trim();

    if (!input.checkValidity() || input.value === "") {
      error.textContent = input.validationMessage || "This field is required.";
      valid = false;
    } else if (field === "salary" && Number(input.value) < 0) {
      error.textContent = "Salary must be positive.";
      valid = false;
    } else {
      error.textContent = "";
      data[field] = field === "salary" ? Number(input.value) : input.value;
    }
  });

  return valid ? data : null;
}

async function refreshEmployees() {
  try {
    const response = await fetch(API_BASE);

    if (!response.ok) {
      throw new Error("Failed to load employees.");
    }

    employees = await response.json();
    updateStats();
    applyFiltersAndSort();
  } catch (error) {
    console.error("Failed to refresh employees:", error);
    if (isInitialLoad) {
      showErrorRow("Unable to fetch employees. Check your server connection.");
    } else {
      showToast("Unable to refresh employees", "error");
    }
  } finally {
    isInitialLoad = false;
  }
}

function applyFiltersAndSort() {
  let filtered = [...employees];
  
  // Apply search filter
  const search = searchInput.value.trim().toLowerCase();
  if (search) {
    filtered = filtered.filter(emp => 
      emp.name.toLowerCase().includes(search) ||
      emp.email.toLowerCase().includes(search) ||
      emp.department.toLowerCase().includes(search) ||
      emp.designation.toLowerCase().includes(search)
    );
  }
  
  // Apply status filter
  const status = statusFilter.value;
  if (status && status !== "All") {
    filtered = filtered.filter(emp => emp.status === status);
  }
  
  // Apply sorting
  const sortBy = sortBySelect.value;
  filtered.sort((a, b) => {
    switch(sortBy) {
      case "name":
        return a.name.localeCompare(b.name);
      case "department":
        return a.department.localeCompare(b.department);
      case "salary-high":
        return b.salary - a.salary;
      case "salary-low":
        return a.salary - b.salary;
      case "newest":
        return new Date(b.createdAt) - new Date(a.createdAt);
      default:
        return 0;
    }
  });
  
  filteredEmployees = filtered;
  renderTable();
}

async function addEmployee(employee) {
  const response = await fetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(employee),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to create employee.");
  }

  return response.json();
}

async function updateEmployee(id, updates) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to update employee.");
  }

  return response.json();
}

async function deleteEmployee(id) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to delete employee.");
  }
}

function startEdit(id) {
  const employee = employees.find((emp) => emp._id === id);
  if (!employee) {
    alert("Employee not found. Try refreshing the page.");
    return;
  }

  editingId = id;
  isEditing = true;

  document.getElementById("employeeId").value = employee._id;
  document.getElementById("name").value = employee.name;
  document.getElementById("email").value = employee.email;
  document.getElementById("department").value = employee.department;
  document.getElementById("designation").value = employee.designation;
  document.getElementById("salary").value = employee.salary;
  document.getElementById("status").value = employee.status;

  submitBtn.textContent = "Update Employee";
  form.classList.add("editing");
}

function resetForm() {
  form.reset();
  document.getElementById("employeeId").value = "";
  submitBtn.textContent = "Add Employee";
  form.classList.remove("editing");
  isEditing = false;
  editingId = null;
  clearErrors();
}

function clearErrors() {
  document.querySelectorAll(".error").forEach((error) => {
    error.textContent = "";
  });
}

function renderTable() {
  tableBody.innerHTML = "";

  if (!Array.isArray(filteredEmployees) || filteredEmployees.length === 0) {
    const hasFilters =
      searchInput.value.trim() !== "" || statusFilter.value !== "All";
    const message = hasFilters
      ? "No employees match your filters."
      : "No employees yet. Add your first teammate!";

    showErrorRow(message);
    paginationEl.style.display = "none";
    return;
  }
  
  // Pagination logic
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedEmployees = filteredEmployees.slice(startIndex, endIndex);
  
  // Update pagination UI
  if (totalPages > 1) {
    paginationEl.style.display = "flex";
    pageInfoEl.textContent = `Page ${currentPage} of ${totalPages}`;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;
  } else {
    paginationEl.style.display = "none";
  }

  paginatedEmployees.forEach((employee) => {
    const clone = template.content.cloneNode(true);
    const row = clone.querySelector("tr");

    row.dataset.id = employee._id;
    row.querySelector('[data-field="name"]').textContent = employee.name;
    row.querySelector('[data-field="email"]').textContent = employee.email;
    row.querySelector('[data-field="department"]').textContent =
      employee.department;
    row.querySelector('[data-field="designation"]').textContent =
      employee.designation;
    row.querySelector('[data-field="salary"]').textContent = formatCurrency(
      employee.salary
    );

    const status = row.querySelector('[data-field="status"]');
    status.textContent = employee.status;
    status.className = `status-chip ${statusClass(employee.status)}`;

    tableBody.appendChild(clone);
  });
}

function showErrorRow(message) {
  const emptyRow = document.createElement("tr");
  emptyRow.className = "empty";
  const cell = document.createElement("td");
  cell.colSpan = 7;
  cell.textContent = message;
  emptyRow.appendChild(cell);
  tableBody.appendChild(emptyRow);
}

function statusClass(status) {
  switch (status) {
    case "Active":
      return "chip-active";
    case "On Leave":
      return "chip-on-leave";
    case "Resigned":
      return "chip-resigned";
    default:
      return "";
  }
}

function formatCurrency(value) {
  if (Number.isNaN(value)) {
    return "—";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

async function confirmDelete(id) {
  const employee = employees.find((emp) => emp._id === id);
  const name = employee ? employee.name : "this employee";

  if (!window.confirm(`Are you sure you want to delete ${name}?`)) {
    return;
  }

  try {
    await deleteEmployee(id);
    if (isEditing && editingId === id) {
      resetForm();
    }
    showToast("Employee deleted successfully", "success");
    await refreshEmployees();
  } catch (error) {
    console.error("Failed to delete employee:", error);
    showToast(error.message || "Failed to delete employee", "error");
  }
}

// Pagination
function changePage(direction) {
  currentPage += direction;
  renderTable();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Statistics Update
function updateStats() {
  const total = employees.length;
  const active = employees.filter(e => e.status === "Active").length;
  const onLeave = employees.filter(e => e.status === "On Leave").length;
  const avgSalary = total > 0 
    ? employees.reduce((sum, e) => sum + e.salary, 0) / total 
    : 0;
  
  totalEmployeesEl.textContent = total;
  activeEmployeesEl.textContent = active;
  onLeaveEmployeesEl.textContent = onLeave;
  avgSalaryEl.textContent = formatCurrency(avgSalary);
}

// Export Functions
function exportToCSV() {
  if (employees.length === 0) {
    showToast("No data to export", "error");
    return;
  }
  
  const headers = ["Name", "Email", "Department", "Designation", "Salary", "Status"];
  const rows = employees.map(emp => [
    emp.name,
    emp.email,
    emp.department,
    emp.designation,
    emp.salary,
    emp.status
  ]);
  
  let csv = headers.join(",") + "\n";
  rows.forEach(row => {
    csv += row.map(field => `"${field}"`).join(",") + "\n";
  });
  
  downloadFile(csv, "employees.csv", "text/csv");
  showToast("CSV exported successfully! ✓", "success");
}

function exportToJSON() {
  if (employees.length === 0) {
    showToast("No data to export", "error");
    return;
  }
  
  const json = JSON.stringify(employees, null, 2);
  downloadFile(json, "employees.json", "application/json");
  showToast("JSON exported successfully! ✓", "success");
}

function downloadFile(content, filename, contentType) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function printReport() {
  window.print();
}

function clearAllData() {
  if (!window.confirm("⚠️ Are you sure you want to delete ALL employees? This action cannot be undone!")) {
    return;
  }
  
  if (!window.confirm("⚠️ FINAL WARNING: This will permanently delete all employee records!")) {
    return;
  }
  
  Promise.all(employees.map(emp => deleteEmployee(emp._id)))
    .then(() => {
      showToast("All data cleared successfully", "success");
      refreshEmployees();
    })
    .catch(error => {
      showToast("Failed to clear all data", "error");
      console.error(error);
    });
}

// Toast Notifications
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  const icon = type === "success" ? "✓" : "✕";
  toast.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-message">${message}</div>
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = "slideOutRight 0.3s ease-out";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  setTheme(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
  
  // Add pulse animation to toggle button
  themeToggle.style.animation = 'none';
  setTimeout(() => {
    themeToggle.style.animation = 'pulse 0.3s ease-out';
  }, 10);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  
  const themeIcon = document.querySelector('.theme-icon');
  const themeText = document.querySelector('.theme-text');
  
  if (theme === 'dark') {
    themeIcon.textContent = '☀️';
    themeText.textContent = 'Light';
  } else {
    themeIcon.textContent = '🌙';
    themeText.textContent = 'Dark';
  }
}

