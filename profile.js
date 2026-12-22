
const KEY = "ourLittleGangProfile";

const imageInput = document.getElementById("profileImage");
const preview = document.getElementById("profilePreview");
const nameInput = document.getElementById("profileName");
const bioInput = document.getElementById("profileBio");
const emojiInput = document.getElementById("profileEmoji");
const message = document.getElementById("profileMessage");

let photoData = "";

const saved = JSON.parse(localStorage.getItem(KEY) || "null");

if (saved) {
  nameInput.value = saved.name || "";
  bioInput.value = saved.bio || "";
  emojiInput.value = saved.emoji || "";
  photoData = saved.photo || "";
  if (photoData) preview.src = photoData;
}

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("กรุณาเลือกรูปภาพนะ");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert("รูปใหญ่เกินไป เลือกรูปไม่เกิน 2 MB นะ");
    imageInput.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    photoData = reader.result;
    preview.src = photoData;
  };

  reader.readAsDataURL(file);
});

document.getElementById("saveProfile").addEventListener("click", () => {
  const profile = {
    name: nameInput.value.trim(),
    bio: bioInput.value.trim(),
    emoji: emojiInput.value.trim(),
    photo: photoData
  };

  if (!profile.name) {
    alert("ใส่ชื่อเล่นก่อนน้า");
    return;
  }

  localStorage.setItem(KEY, JSON.stringify(profile));
  message.textContent = "บันทึกโปรไฟล์เรียบร้อยแล้ว ♡";
});
