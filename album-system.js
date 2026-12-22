
const STORE = "twf-bilingual-v2";
const DB_NAME = "TripWithFriendsPhotos";
const PHOTO_STORE = "photos";

let db = JSON.parse(localStorage.getItem(STORE) || "{}");
db.albums ||= [];

function save() {
  localStorage.setItem(STORE, JSON.stringify(db));
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[c]));
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(PHOTO_STORE)) {
        request.result.createObjectStore(PHOTO_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function putPhoto(photo) {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(PHOTO_STORE, "readwrite");
    tx.objectStore(PHOTO_STORE).put(photo);
    tx.oncomplete = () => { database.close(); resolve(); };
    tx.onerror = () => { database.close(); reject(tx.error); };
  });
}

async function getPhoto(id) {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(PHOTO_STORE, "readonly");
    const request = tx.objectStore(PHOTO_STORE).get(id);
    request.onsuccess = () => {
      database.close();
      resolve(request.result);
    };
    request.onerror = () => {
      database.close();
      reject(request.error);
    };
  });
}

async function deletePhoto(id) {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(PHOTO_STORE, "readwrite");
    tx.objectStore(PHOTO_STORE).delete(id);
    tx.oncomplete = () => { database.close(); resolve(); };
    tx.onerror = () => { database.close(); reject(tx.error); };
  });
}

function showMessage(message) {
  let box = document.getElementById("albumMessage");
  if (!box) {
    box = document.createElement("p");
    box.id = "albumMessage";
    box.className = "muted";
    document.querySelector(".album-page, #albumDetailApp")?.prepend(box);
  }
  if (box) box.textContent = message;
}

function renderAlbums() {
  const albumId = new URLSearchParams(location.search).get("album");

  if (albumId) {
    renderDetail(albumId);
  } else {
    renderAlbumList();
  }
}

function renderAlbumList() {
  const grid = document.getElementById("albumGrid");
  if (!grid) return;

  const modal = document.getElementById("createAlbumModal");
  const openButton = document.getElementById("openCreateAlbum");
  const closeButton = document.getElementById("closeCreateAlbum");
  const form = document.getElementById("createAlbumForm");
  const privacy = document.getElementById("albumPrivacy");
  const inviteArea = document.getElementById("inviteFriendsArea");

  openButton?.addEventListener("click", () => {
    modal.classList.remove("hidden");
  });

  closeButton?.addEventListener("click", () => {
    modal.classList.add("hidden");
  });

  modal?.addEventListener("click", e => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  privacy?.addEventListener("change", () => {
    inviteArea.classList.toggle("hidden", privacy.value !== "invite");
  });

  function drawAlbums() {
    const search = document.getElementById("albumSearch").value.toLowerCase();
    const filter = document.getElementById("albumFilter").value;

    const albums = db.albums.filter(album => {
      const matchName = album.name.toLowerCase().includes(search);
      const matchPrivacy = filter === "all" || album.privacy === filter;
      return matchName && matchPrivacy;
    });

    grid.innerHTML = albums.length ? albums.map(album => `
      <article class="card album-card">
        <div class="card-icon">📷</div>
        <h3>${esc(album.name)}</h3>
        <p>${esc(album.description || "ความทรงจำของพวกเรา ♡")}</p>
        <span class="tag">
          ${album.privacy === "private" ? "🔒 ส่วนตัว" :
            album.privacy === "invite" ? "💌 เชิญเพื่อน" : "👥 กลุ่มทั้งหมด"}
        </span>
        <p>📸 ${(album.photos || []).length} รูป</p>
        <button class="album-create-btn" data-open="${album.id}">
          เปิดอัลบั้ม ♡
        </button>
      </article>
    `).join("") : `
      <div class="empty-albums">
        <div class="empty-icon">♡</div>
        <h2>ยังไม่มีอัลบั้มเลย</h2>
        <p>มาเริ่มเก็บความทรงจำแรกของพวกเรากันเถอะ</p>
      </div>
    `;

    grid.querySelectorAll("[data-open]").forEach(button => {
      button.addEventListener("click", () => {
        location.href = "album-detail.html?album=" +
          encodeURIComponent(button.dataset.open);
      });
    });
  }

  form?.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("albumName").value.trim();
    if (!name) return;

    const album = {
      id: crypto.randomUUID(),
      name,
      description: document.getElementById("albumDescription").value.trim(),
      privacy: privacy.value,
      invited: document.getElementById("inviteFriends").value
        .split(",").map(x => x.trim()).filter(Boolean),
      photos: [],
      createdAt: new Date().toISOString()
    };

    db.albums.unshift(album);
    save();
    form.reset();
    inviteArea.classList.add("hidden");
    modal.classList.add("hidden");
    drawAlbums();
    showMessage("สร้างอัลบั้มเรียบร้อยแล้ว ♡");
  });

  document.getElementById("albumSearch")?.addEventListener("input", drawAlbums);
  document.getElementById("albumFilter")?.addEventListener("change", drawAlbums);

  drawAlbums();
}

async function renderDetail(albumId) {
  const app = document.getElementById("albumDetailApp");
  if (!app) return;

  const album = db.albums.find(item => item.id === albumId);

  if (!album) {
    app.innerHTML = `<p>ไม่พบอัลบั้มนี้ ♡ <a href="albums.html">กลับไปหน้าอัลบั้ม</a></p>`;
    return;
  }

  album.photos ||= [];

  app.innerHTML = `
    <section class="album-page">
      <p class="album-eyebrow">OUR LITTLE MEMORIES ♡</p>
      <h1>${esc(album.name)}</h1>
      <p>${esc(album.description)}</p>
      <button class="album-create-btn" id="backAlbums">← กลับไปอัลบั้ม</button>

      <div class="modal-content" style="margin-top:24px">
        <h2>📷 เพิ่มรูปภาพ</h2>
        <form id="photoForm">
          <label>เลือกรูปภาพ
            <input type="file" id="photoFiles" accept="image/*" multiple required>
          </label>
          <label>ชื่อผู้เพิ่มรูป
            <input id="photoAuthor" maxlength="50" placeholder="ชื่อเล่น">
          </label>
          <label>คำบรรยาย
            <input id="photoCaption" maxlength="150" placeholder="วันนี้สนุกมาก ♡">
          </label>
          <button class="album-create-btn" type="submit">เพิ่มรูปภาพ ♡</button>
        </form>
      </div>
      <div id="photoGrid" class="album-grid" style="margin-top:24px"></div>
    </section>
  `;

  document.getElementById("backAlbums").onclick = () => {
    location.href = "albums.html";
  };

  document.getElementById("photoForm").onsubmit = async e => {
    e.preventDefault();
    const files = [...document.getElementById("photoFiles").files];

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;

        const id = crypto.randomUUID();
        await putPhoto({ id, blob: file });

        album.photos.push({
          id,
          caption: document.getElementById("photoCaption").value.trim(),
          author: document.getElementById("photoAuthor").value.trim() || "สมาชิก",
          date: new Date().toLocaleDateString("th-TH")
        });
      }

      save();
      await drawPhotos(album);
      e.target.reset();
      showMessage("เพิ่มรูปภาพเรียบร้อย ♡");
    } catch (error) {
      console.error(error);
      alert("เพิ่มรูปไม่สำเร็จ ลองใหม่อีกครั้งนะ");
    }
  };

  await drawPhotos(album);
}

async function drawPhotos(album) {
  const grid = document.getElementById("photoGrid");
  const cards = [];

  for (const photo of album.photos) {
    const stored = await getPhoto(photo.id);
    if (!stored) continue;

    const url = URL.createObjectURL(stored.blob);
    cards.push(`
      <article class="card">
        <img src="${url}" alt="${esc(photo.caption)}"
          style="width:100%;border-radius:14px;cursor:zoom-in"
          data-zoom="${url}">
        <p>${esc(photo.caption || "a lovely moment ♡")}</p>
        <p class="muted">♡ ${esc(photo.author)} · ${esc(photo.date)}</p>
        <button class="tiny-btn" data-edit="${photo.id}">แก้คำบรรยาย</button>
        <button class="tiny-btn delete" data-delete="${photo.id}">ลบรูป</button>
      </article>
    `);
  }

  grid.innerHTML = cards.length ? cards.join("") : `<p>อัลบั้มนี้ยังไม่มีรูปภาพ ♡</p>`;

  grid.querySelectorAll("[data-zoom]").forEach(img => {
    img.onclick = () => window.open(img.dataset.zoom, "_blank");
  });

  grid.querySelectorAll("[data-edit]").forEach(button => {
    button.onclick = () => {
      const photo = album.photos.find(p => p.id === button.dataset.edit);
      const caption = prompt("แก้ไขคำบรรยาย", photo.caption);
      if (caption === null) return;
      photo.caption = caption;
      save();
      drawPhotos(album);
    };
  });

  grid.querySelectorAll("[data-delete]").forEach(button => {
    button.onclick = async () => {
      if (!confirm("ต้องการลบรูปนี้ใช่ไหม?")) return;
      const id = button.dataset.delete;
      await deletePhoto(id);
      album.photos = album.photos.filter(p => p.id !== id);
      save();
      drawPhotos(album);
    };
  });
}

renderAlbums();
