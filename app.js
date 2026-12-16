const defaultPatients = [
  { name: "Siti Nurhaliza", recordNumber: "RM-2026-0248", birthDate: "1995-04-12", gender: "Perempuan", status: "Selesai", visit: "16 Des 2026", phone: "081234567890" },
  { name: "Budi Santoso", recordNumber: "RM-2026-0247", birthDate: "1988-09-23", gender: "Laki-laki", status: "Menunggu", visit: "16 Des 2026", phone: "081298765432" },
  { name: "Anisa Rahma", recordNumber: "RM-2026-0246", birthDate: "2001-01-08", gender: "Perempuan", status: "Dalam Pemeriksaan", visit: "16 Des 2026", phone: "082112345678" },
  { name: "Rudi Hartono", recordNumber: "RM-2026-0245", birthDate: "1974-06-30", gender: "Laki-laki", status: "Selesai", visit: "15 Des 2026", phone: "083812345678" },
  { name: "Maya Kusuma", recordNumber: "RM-2026-0244", birthDate: "1999-11-17", gender: "Perempuan", status: "Selesai", visit: "15 Des 2026", phone: "085612345678" }
];

const storageKey = "medica-patients";
let patients = loadPatients();

function loadPatients() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(stored) ? stored : defaultPatients;
  } catch {
    return defaultPatients;
  }
}

function savePatients() {
  localStorage.setItem(storageKey, JSON.stringify(patients));
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function statusClass(status) {
  if (status === "Menunggu") return "waiting";
  if (status === "Dalam Pemeriksaan") return "exam";
  return "done";
}

function patientRow(patient) {
  return `
    <tr>
      <td>
        <div class="patient-cell">
          <div class="patient-avatar">${initials(patient.name)}</div>
          <div class="patient-copy"><strong>${escapeHtml(patient.name)}</strong><span>${escapeHtml(patient.gender || "Belum diisi")}</span></div>
        </div>
      </td>
      <td>${escapeHtml(patient.recordNumber)}</td>
      <td>${formatDate(patient.birthDate)}</td>
      <td><span class="status ${statusClass(patient.status)}">${escapeHtml(patient.status)}</span></td>
      <td>${escapeHtml(patient.visit || "16 Des 2026")}</td>
      <td><button class="row-menu" type="button" aria-label="Menu ${escapeHtml(patient.name)}">···</button></td>
    </tr>`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function renderPatients(query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = patients.filter(patient =>
    [patient.name, patient.recordNumber, patient.phone].some(value =>
      String(value || "").toLowerCase().includes(normalizedQuery)
    )
  );

  const dashboardRows = filtered.slice(0, 5).map(patientRow).join("");
  const allRows = filtered.map(patientRow).join("");

  document.getElementById("patientTableBody").innerHTML = dashboardRows ||
    `<tr><td colspan="6" style="text-align:center;color:#7a837e">Tidak ada pasien ditemukan</td></tr>`;
  document.getElementById("allPatientTableBody").innerHTML = allRows ||
    `<tr><td colspan="6" style="text-align:center;color:#7a837e">Tidak ada pasien ditemukan</td></tr>`;
  document.getElementById("tableCount").textContent =
    `Menampilkan ${Math.min(filtered.length, 5)} dari ${patients.length + 243} pasien`;
  document.getElementById("totalPatients").textContent = String(patients.length + 243);
}

const modal = document.getElementById("patientModal");
const form = document.getElementById("patientForm");

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => form.elements.name.focus(), 100);
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  form.reset();
}

document.getElementById("openFormButton").addEventListener("click", openModal);
document.getElementById("closeModalButton").addEventListener("click", closeModal);
document.getElementById("cancelButton").addEventListener("click", closeModal);
modal.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  data.visit = "16 Des 2026";
  patients.unshift(data);
  savePatients();
  renderPatients();
  closeModal();

  const toast = document.getElementById("toast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
});

document.getElementById("patientSearch").addEventListener("input", event => renderPatients(event.target.value));

document.querySelectorAll(".nav-item[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".page").forEach(page => page.classList.add("hidden"));
    document.getElementById(`${button.dataset.view}View`).classList.remove("hidden");
    document.getElementById("sidebar").classList.remove("open");
  });
});

document.getElementById("menuButton").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.addEventListener("click", event => {
  const sidebar = document.getElementById("sidebar");
  if (window.innerWidth <= 720 && sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) && !document.getElementById("menuButton").contains(event.target)) {
    sidebar.classList.remove("open");
  }
});

const today = new Intl.DateTimeFormat("id-ID", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(new Date());
document.getElementById("todayLabel").textContent = today;

renderPatients();
