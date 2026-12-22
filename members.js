
const KEY = "ourLittleGangProfile";

const grid = document.getElementById("membersGrid");

function showMembers() {
  const profile = JSON.parse(localStorage.getItem(KEY) || "null");

  if (!profile || !profile.name) {
    grid.innerHTML = `
      <div class="empty-albums">
        <h2>ยังไม่มีโปรไฟล์เลย ♡</h2>
        <p>มาแนะนำตัวให้เพื่อนรู้จักกันเถอะ</p>
        <a href="profile.html">สร้างโปรไฟล์ของฉัน</a>
      </div>
    `;
    return;
  }

  const avatar = profile.photo ||
    "https://placehold.co/160x160/e9def8/75658d?text=♡";

  grid.innerHTML = `
    <article class="member-card">
      <img src="${avatar}" alt="รูปโปรไฟล์">
      <h2>${escapeHTML(profile.emoji || "♡")} ${escapeHTML(profile.name)}</h2>
      <p>${escapeHTML(profile.bio || "ยังไม่ได้เขียนแนะนำตัว")}</p>
      <span>Our Little Gang Member ♡</span>
    </article>
  `;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

showMembers();
