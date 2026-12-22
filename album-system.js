
/* ==========================================
   TRIP WITH FRIENDS - ALBUM SYSTEM
   Baby Blue + Lavender
   ========================================== */

const ALBUM_DB_NAME = "TripWithFriendsPhotos";
const ALBUM_STORE = "photos";

// เตรียมพื้นที่เก็บอัลบั้ม
function prepareAlbums() {
  if (!db.albums) db.albums = [];
  save();
}

// เปิดฐานข้อมูลรูปภาพ IndexedDB
function openAlbumDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(ALBUM_DB_NAME, 1);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(ALBUM_STORE)) {
        database.createObjectStore(ALBUM_STORE, {
          keyPath: "id"
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// บันทึกรูปภาพ
async function storeAlbumPhoto(photo) {
  const database = await openAlbumDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      ALBUM_STORE,
      "readwrite"
    );

    transaction.objectStore(ALBUM_STORE).put(photo);

    transaction.oncomplete = () => {
      database.close();
      resolve();
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

// ดึงรูปภาพ
async function getAlbumPhoto(id) {
  const database = await openAlbumDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      ALBUM_STORE,
      "readonly"
    );

    const request = transaction
      .objectStore(ALBUM_STORE)
      .get(id);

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

// ลบรูปภาพ
async function removeAlbumPhoto(id) {
  const database = await openAlbumDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      ALBUM_STORE,
      "readwrite"
    );

    transaction.objectStore(ALBUM_STORE).delete(id);

    transaction.oncomplete = () => {
      database.close();
      resolve();
    };

    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

// เปิดหน้าอัลบั้ม
function renderAlbums() {
  prepareAlbums();

  const albumId = new URLSearchParams(
    location.search
  ).get("album");

  if (albumId) {
    renderAlbumDetail(albumId);
  } else {
    renderAlbumsPage();
  }
}

// ==========================================
// หน้าแสดงอัลบั้มทั้งหมด
// ==========================================

function renderAlbumsPage() {
  const albums = db.albums || [];

  shell(`
    <div class="page-head">
      <div>
        <p class="eyebrow">LITTLE MOMENTS, BIG MEMORIES</p>
        <h2>อัลบั้มรูป / Our Albums ♡</h2>
        <p class="muted">
          พื้นที่เก็บภาพความทรงจำของพวกเรา
        </p>
      </div>
    </div>

    <form class="form-card" id="createAlbumForm">
      <h3>＋ สร้างอัลบั้มใหม่ / Create Album</h3>

      <label>
        ชื่ออัลบั้ม / Album name
        <input name="name" required
          placeholder="เช่น ทริปทะเล 27/12">
      </label>

      <label>
        วันที่ / Date
        <input name="date" type="date">
      </label>

      <label>
        สถานที่ / Location
        <input name="place"
          placeholder="เช่น หัวหิน">
      </label>

      <label>
        สิทธิ์การเข้าถึง / Album privacy
        <select name="privacy">
          <option value="private">
            ส่วนตัว / Private
          </option>
          <option value="invite">
            เชิญเพื่อน / Invite friends
          </option>
          <option value="group">
            ทั้งกลุ่ม / Whole group
          </option>
        </select>
      </label>

      <label>
        รายชื่อเพื่อนที่ต้องการเชิญ
        <input name="invited"
          placeholder="เช่น Aomsin, Mint, Jane">
      </label>

      <button class="primary-btn" type="submit">
        สร้างอัลบั้ม ♡
      </button>
    </form>

    <div class="grid" id="albumList">
      ${albums.map(album => `
        <article class="card">
          <div class="card-icon">📷</div>

          <h3>${esc(album.name)}</h3>

          <p>
            📅 ${esc(album.date || "ไม่ระบุวันที่")}<br>
            📍 ${esc(album.place || "ไม่ระบุสถานที่")}<br>
            📸 ${album.photos.length} รูป
          </p>

          <span class="tag">
            ${album.privacy === "private"
              ? "🔒 ส่วนตัว"
              : album.privacy === "invite"
              ? "💌 เชิญเพื่อน"
              : "👥 ทั้งกลุ่ม"}
          </span>

          <div class="card-actions">
            <button class="primary-btn"
              data-open-album="${album.id}">
              เปิดอัลบั้ม ♡
            </button>
          </div>
        </article>
      `).join("")}
    </div>

    ${albums.length ? "" : `
      <div class="empty">
        ยังไม่มีอัลบั้มเลย
        <br>
        มาสร้างอัลบั้มแรกกันนะ ♡
      </div>
    `}
  `);

  document.getElementById("createAlbumForm")
    .onsubmit = e => {
      e.preventDefault();

      const f = e.target.elements;

      const album = {
        id: crypto.randomUUID(),
        name: f.name.value.trim(),
        date: f.date.value,
        place: f.place.value.trim(),
        privacy: f.privacy.value,
        invited: f.invited.value
          .split(",")
          .map(x => x.trim())
          .filter(Boolean),
        photos: [],
        createdAt: new Date().toISOString()
      };

      db.albums.unshift(album);

      save();
      renderAlbums();

      toast("สร้างอัลบั้มแล้ว ♡");
    };

  document.querySelectorAll("[data-open-album]")
    .forEach(button => {
      button.onclick = () => {
        location.href =
          "albums.html?album=" +
          encodeURIComponent(button.dataset.openAlbum);
      };
    });
}

// ==========================================
// หน้าแสดงรูปภาพในอัลบั้ม
// ==========================================

async function renderAlbumDetail(albumId) {
  const album = db.albums.find(
    item => item.id === albumId
  );

  if (!album) {
    shell(`
      <div class="empty">
        ไม่พบอัลบั้มนี้ ♡
        <p><a href="albums.html">กลับไปหน้าอัลบั้ม</a></p>
      </div>
    `);
    return;
  }

  shell(`
    <div class="page-head">
      <div>
        <p class="eyebrow">OUR LITTLE MEMORIES</p>
        <h2>${esc(album.name)} ♡</h2>
        <p class="muted">
          📅 ${esc(album.date || "ไม่ระบุวันที่")}
          · 📍 ${esc(album.place || "ไม่ระบุสถานที่")}
        </p>
      </div>
    </div>

    <button class="tiny-btn" id="backAlbums">
      ← กลับไปอัลบั้มทั้งหมด
    </button>

    <div class="form-card" style="margin-top:20px">
      <h3>📷 เพิ่มรูปในอัลบั้ม</h3>

      <form id="uploadAlbumPhotos">
        <label>
          เลือกรูปภาพ / Choose photos
          <input name="files" type="file"
            accept="image/*" multiple required>
        </label>

        <label>
          ชื่อผู้เพิ่มรูป / Uploaded by
          <input name="author" maxlength="50"
            placeholder="ชื่อเล่นของเรา">
        </label>

        <label>
          คำบรรยายเริ่มต้น / Caption
          <input name="caption" maxlength="150"
            placeholder="วันนี้สนุกมากเลย ♡">
        </label>

        <button class="primary-btn" type="submit">
          เพิ่มรูปภาพ ♡
        </button>
      </form>
    </div>

    <div class="grid" id="albumPhotos"
      style="margin-top:25px">
      <div class="empty">กำลังโหลดรูปภาพ...</div>
    </div>
  `);

  document.getElementById("backAlbums").onclick = () => {
    location.href = "albums.html";
  };

  document.getElementById("uploadAlbumPhotos")
    .onsubmit = async e => {
      e.preventDefault();

      const f = e.target.elements;
      const files = [...f.files.files];

      try {
        for (const file of files) {
          if (!file.type.startsWith("image/")) continue;

          const photo = {
            id: crypto.randomUUID(),
            albumId: album.id,
            blob: file
          };

          await storeAlbumPhoto(photo);

          album.photos.push({
            id: photo.id,
            caption: f.caption.value.trim(),
            author: f.author.value.trim() || "สมาชิก",
            date: new Date().toLocaleDateString("th-TH")
          });
        }

        save();
        renderAlbumDetail(albumId);
        toast("เพิ่มรูปภาพเรียบร้อย ♡");
      } catch (error) {
        console.error(error);
        toast("เพิ่มรูปไม่สำเร็จ ลองใหม่อีกครั้งนะ");
      }
    };

  await displayAlbumPhotos(album);
}

// ==========================================
// แสดงรูปภาพทั้งหมด
// ==========================================

async function displayAlbumPhotos(album) {
  const container = document.getElementById("albumPhotos");
  if (!container) return;

  if (!album.photos.length) {
    container.innerHTML = `
      <div class="empty">
        อัลบั้มนี้ยังไม่มีรูปภาพ ♡
      </div>
    `;
    return;
  }

  const cards = [];

  for (const photo of album.photos) {
    const stored = await getAlbumPhoto(photo.id);

    if (!stored) continue;

    const url = URL.createObjectURL(stored.blob);

    cards.push(`
      <article class="card album-card">
        <img
          class="album-img"
          src="${url}"
          alt="${esc(photo.caption)}"
          data-view-photo="${photo.id}"
          style="cursor:zoom-in"
        >

        <p>${esc(photo.caption || "a lovely moment ♡")}</p>

        <p class="muted">
          ♡ ${esc(photo.author)}
          <br>
          📅 ${esc(photo.date)}
        </p>

        <div class="card-actions">
          <button class="tiny-btn"
            data-edit-caption="${photo.id}">
            แก้คำบรรยาย
          </button>

          <button class="tiny-btn delete"
            data-delete-photo="${photo.id}">
            ลบรูป
          </button>
        </div>
      </article>
    `);
  }

  container.innerHTML = cards.join("");

  // เปิดรูปขนาดใหญ่
  container.querySelectorAll("[data-view-photo]")
    .forEach(img => {
      img.onclick = () => {
        const viewer = document.createElement("div");

        viewer.style.cssText = `
          position:fixed;
          inset:0;
          z-index:9999;
          background:rgba(20,15,35,.92);
          display:flex;
          align-items:center;
          justify-content:center;
          padding:20px;
          cursor:zoom-out;
        `;

        viewer.innerHTML = `
          <img src="${img.src}"
            style="
              max-width:95%;
              max-height:90%;
              object-fit:contain;
              border-radius:16px;
            ">
        `;

        viewer.onclick = () => viewer.remove();
        document.body.appendChild(viewer);
      };
    });

  // แก้ไขคำบรรยาย
  container.querySelectorAll("[data-edit-caption]")
    .forEach(button => {
      button.onclick = () => {
        const photo = album.photos.find(
          p => p.id === button.dataset.editCaption
        );

        if (!photo) return;

        const caption = prompt(
          "แก้ไขคำบรรยายรูปภาพ",
          photo.caption
        );

        if (caption === null) return;

        photo.caption = caption;
        save();
        renderAlbumDetail(album.id);
      };
    });

  // ลบรูปภาพ
  container.querySelectorAll("[data-delete-photo]")
    .forEach(button => {
      button.onclick = async () => {
        if (!confirm("ต้องการลบรูปนี้ใช่ไหม?")) return;

        const id = button.dataset.deletePhoto;

        try {
          await removeAlbumPhoto(id);

          album.photos = album.photos.filter(
            p => p.id !== id
          );

          save();
          renderAlbumDetail(album.id);
          toast("ลบรูปแล้ว ♡");
        } catch (error) {
          console.error(error);
          toast("ลบรูปไม่สำเร็จ");
        }
      };
    });
}
