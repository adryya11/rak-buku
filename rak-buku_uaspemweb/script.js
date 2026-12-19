// ====== KONFIGURASI SUPABASE (ganti dengan milik Anda) ======
const SUPABASE_URL = "https://xroqnwnvpcuwfsrleays.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_MZe6lsWgGO5tOJN2P9kfgQ_SsH4D8q4";
const TABLE = "buku";
// =============================================================

const configured = !SUPABASE_URL.startsWith("GANTI") && !SUPABASE_KEY.startsWith("GANTI");
const db = configured ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

let books = [
  { id: 1, judul: "Laskar Pelangi", penulis: "Andrea Hirata", genre: "Novel", status: "Selesai", rating: 5 },
  { id: 2, judul: "Atomic Habits", penulis: "James Clear", genre: "Pengembangan diri", status: "Sedang dibaca", rating: null },
  { id: 3, judul: "Bumi Manusia", penulis: "Pramoedya Ananta Toer", genre: "Sastra", status: "Ingin dibaca", rating: null },
];

const $ = (id) => document.getElementById(id);
const STATUSES = ["Ingin dibaca", "Sedang dibaca", "Selesai"];
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function setStatus(msg, type) {
  $("status").textContent = msg;
  $("status").className = "status " + (type || "");
}

async function loadData() {
  if (!configured) {
    setStatus("Mode demo: Supabase belum diisi di script.js, data hanya contoh.");
    return render();
  }
  const { data, error } = await db.from(TABLE).select("*").order("id", { ascending: false });
  if (error) {
    setStatus("Gagal terhubung ke database: " + error.message, "err");
    books = [];
  } else {
    books = data;
    setStatus("Terhubung ke database Supabase.", "ok");
  }
  render();
}

function render() {
  $("cAll").textContent = books.length;
  $("cWant").textContent = books.filter((b) => b.status === STATUSES[0]).length;
  $("cNow").textContent = books.filter((b) => b.status === STATUSES[1]).length;
  $("cDone").textContent = books.filter((b) => b.status === STATUSES[2]).length;

  const q = $("cari").value.toLowerCase().trim();
  const st = $("filterStatus").value;
  const list = books.filter((b) =>
    (!st || b.status === st) &&
    (!q || b.judul.toLowerCase().includes(q) || b.penulis.toLowerCase().includes(q))
  );

  $("grid").innerHTML = list.length
    ? list.map((b) => `
      <article class="book s-${esc(b.status.split(" ")[0])}">
        <h3>${esc(b.judul)}</h3>
        <span class="by">${esc(b.penulis)}</span>
        ${b.genre ? `<span class="genre">${esc(b.genre)}</span>` : ""}
        ${b.rating ? `<span class="stars" aria-label="Rating ${b.rating} dari 5">${"★".repeat(b.rating)}${"☆".repeat(5 - b.rating)}</span>` : ""}
        <div class="act">
          <select data-id="${b.id}" class="ubah" aria-label="Ubah status">
            ${STATUSES.map((s) => `<option ${s === b.status ? "selected" : ""}>${s}</option>`).join("")}
          </select>
          <button class="del" data-id="${b.id}">Hapus</button>
        </div>
      </article>`).join("")
    : '<p class="empty">Tidak ada buku yang cocok. Tambahkan buku lewat formulir di atas.</p>';
}

$("cari").addEventListener("input", render);
$("filterStatus").addEventListener("change", render);

$("formBuku").addEventListener("submit", async (e) => {
  e.preventDefault();
  const item = {
    judul: $("fJudul").value.trim(),
    penulis: $("fPenulis").value.trim(),
    genre: $("fGenre").value.trim() || null,
    status: $("fStatus").value,
    rating: $("fRating").value ? Number($("fRating").value) : null,
  };
  if (configured) {
    const { error } = await db.from(TABLE).insert(item);
    if (error) return setStatus("Gagal menyimpan: " + error.message, "err");
    await loadData();
  } else {
    books.unshift({ id: Date.now(), ...item });
    render();
  }
  e.target.reset();
});

$("grid").addEventListener("click", async (e) => {
  if (!e.target.classList.contains("del")) return;
  const id = e.target.dataset.id;
  if (!confirm("Hapus buku ini?")) return;
  if (configured) {
    const { error } = await db.from(TABLE).delete().eq("id", id);
    if (error) return setStatus("Gagal menghapus: " + error.message, "err");
    await loadData();
  } else {
    books = books.filter((b) => String(b.id) !== id);
    render();
  }
});

$("grid").addEventListener("change", async (e) => {
  if (!e.target.classList.contains("ubah")) return;
  const id = e.target.dataset.id, status = e.target.value;
  if (configured) {
    const { error } = await db.from(TABLE).update({ status }).eq("id", id);
    if (error) return setStatus("Gagal mengubah status: " + error.message, "err");
    await loadData();
  } else {
    books.find((b) => String(b.id) === id).status = status;
    render();
  }
});

loadData();
