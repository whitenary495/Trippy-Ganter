const STORE="twf-bilingual-v2";
const blank={
  trips:[],
  places:[],
  photos:[],
  albums:[],
  memories:[],
  groupName:"Our little gang",
  lang:"th"
};
let db=read();
function read(){
  try{
    const data={...blank,...JSON.parse(localStorage.getItem(STORE)||"{}")};

    // นำรูปจากระบบอัลบั้มเก่ามารวมไว้ในอัลบั้มเดิม
    if(data.photos.length && !data.albums.length){
      data.albums.push({
        id:crypto.randomUUID(),
        name:"อัลบั้มเดิมของเรา",
        date:"",
        privacy:"group",
        invited:"",
        photos:data.photos.map(p=>({
          id:p.id || crypto.randomUUID(),
          src:p.src,
          caption:p.caption || "",
          author:"สมาชิก",
          createdAt:new Date().toISOString()
        }))
      });
      data.photos=[];
    }

    return data;
  }catch{
    return {...blank};
  }
}
function save(){localStorage.setItem(STORE,JSON.stringify(db));}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
const page=document.body.dataset.page;
const nav=[["index.html","หน้าแรก","Home","home"],["trips.html","แพลนเที่ยว","My Trips","trips"],["places.html","สถานที่","Places","places"],["albums.html","อัลบั้มรูป","Albums","albums"],["memories.html","ความทรงจำ","Memories","memories"],["settings.html","ตั้งค่า","Settings","settings"]];
function bilingual(th,en){return db.lang==="th"?`${th} <small class="en">${en}</small>`:`${en} <small class="en">${th}</small>`}
function header(){return `<header class="navbar"><a class="logo" href="index.html">${esc(db.groupName)} <span>♡</span></a><nav>${nav.map(n=>`<a class="${page===n[3]?"active":""}" href="${n[0]}">${db.lang==="th"?n[1]:n[2]}</a>`).join("")}</nav><button class="lang-btn" id="langToggle">${db.lang==="th"?"EN / English":"TH / ไทย"}</button></header>`}
function shell(content){document.getElementById("app").innerHTML=header()+`<main>${content}</main><footer class="footer">Trip with Friends ♡<small>collect places · capture moments · keep memories</small></footer><div class="toast" id="toast"></div>`;document.getElementById("langToggle").onclick=()=>{db.lang=db.lang==="th"?"en":"th";save();render()};}
function toast(msg){let t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2100)}
function actionForm(title,fields,button){return `<form class="form-card" id="entryForm"><h3>${title}</h3>${fields}<button class="primary-btn" type="submit">${button}</button></form>`}
function render(){
 if(page==="home"){shell(`<section class="hero"><div><p class="eyebrow">✿ YOUR LITTLE TRAVEL DIARY ✿</p><h1>Let's make<br><span>memories together.</span></h1><p class="lead">พื้นที่เล็ก ๆ สำหรับวางแผนเที่ยว เก็บสถานที่โปรด และบันทึกความทรงจำของพวกเรา<br>A little place to plan trips and keep our favorite memories.</p><a class="primary-btn" href="trips.html">เริ่มวางแผน / Plan a trip ♡</a></div><div class="hero-art"><span class="decor one">✦</span><div class="polaroid"><div class="photo-scene">☁<small>somewhere beautiful</small></div><p>our next adventure ♡</p></div><span class="decor two">✿</span></div></section><section><div class="page-head"><div><p class="eyebrow">OUR LITTLE SPACE</p><h2>เลือกมุมที่อยากไป ♡</h2><p class="muted">Choose where you want to go</p></div></div><div class="grid">${nav.slice(1).map((n,i)=>`<a class="card" style="text-decoration:none;color:inherit" href="${n[0]}"><div class="card-icon">${["✈","⌖","📷","♡","⚙"][i]}</div><h3>${n[1]}</h3><p>${n[2]} · กดเพื่อเปิดหน้านี้</p></a>`).join("")}</div></section>`);}
 if(page==="trips"){shell(`<div class="page-head"><div><p class="eyebrow">LET'S GO SOMEWHERE</p><h2>แพลนเที่ยว / My Trips ✈</h2><p class="muted">วางแผนทริปครั้งต่อไปของแก๊งเรา · Plan your next adventure</p></div></div>${actionForm("＋ เพิ่มทริป / Add a trip",`<label>ชื่อทริป / Trip name<input name="name" required placeholder="เช่น ทะเลกับแก๊งเพื่อน"></label><label>วันที่ / Date<input name="date" type="date"></label><label>สถานที่ / Destination<input name="destination" placeholder="เช่น หัวหิน"></label><label>รายละเอียด / Notes<textarea name="details" rows="3"></textarea></label>`,"บันทึกทริป / Save trip")}<div class="grid" id="items">${db.trips.map(t=>`<article class="card"><div class="card-icon">✈</div><h3>${esc(t.name)}</h3><p>📍 ${esc(t.destination)}<br>♡ ${esc(t.date)}<br>${esc(t.details)}</p><div class="card-actions"><button class="tiny-btn delete" data-del="trips" data-id="${t.id}">ลบ / Delete</button></div></article>`).join("")}</div>${db.trips.length?"":`<div class="empty">ยังไม่มีแพลนเที่ยว · No trips yet ♡</div>`}`);bindAdd("trips",f=>({name:f.name.value,date:f.date.value,destination:f.destination.value,details:f.details.value}));}
 if(page==="places"){shell(`<div class="page-head"><div><p class="eyebrow">SAVE IT FOR LATER</p><h2>สถานที่ที่อยากไป / Places ⌖</h2><p class="muted">คาเฟ่ ร้านอาหาร และที่เที่ยว · Cafés, food & places</p></div></div>${actionForm("＋ เพิ่มสถานที่ / Add a place",`<label>ชื่อสถานที่ / Place name<input name="name" required></label><label>ลิงก์ / Link<input name="url" type="url" placeholder="https://..."></label><label>หมวดหมู่ / Category<select name="category"><option>เที่ยว / Travel</option><option>กิน / Food</option><option>ช้อป / Shopping</option><option>คาเฟ่ / Café</option><option>อื่น ๆ / Other</option></select></label>`,"บันทึกสถานที่ / Save place")}<div class="grid">${db.places.map(p=>`<article class="card place-row"><div><h3>${esc(p.name)}</h3><p>${p.url?`<a href="${esc(p.url)}" target="_blank" rel="noopener">เปิดลิงก์ / Open link ↗</a>`:"ยังไม่มีลิงก์"}</p><span class="tag">${esc(p.category)}</span></div><button class="tiny-btn delete" data-del="places" data-id="${p.id}">ลบ / Delete</button></article>`).join("")}</div>${db.places.length?"":`<div class="empty">ยังไม่มีสถานที่ที่บันทึกไว้ · No saved places yet</div>`}`);bindAdd("places",f=>({name:f.name.value,url:f.url.value,category:f.category.value}));}
 if(page==="albums"){
  renderAlbums();
}
 if(page==="memories"){shell(`<div class="page-head"><div><p class="eyebrow">A NOTE TO REMEMBER</p><h2>ความทรงจำ / Memories ☁</h2><p class="muted">เขียนเรื่องเล็ก ๆ ที่ไม่อยากลืม · Write down the little things</p></div></div>${actionForm("♡ เขียนบันทึก / Write a memory",`<label>หัวข้อ / Title<input name="title" required maxlength="70" placeholder="ทริปแรกของพวกเรา..."></label><label>เรื่องราว / Your story<textarea name="text" rows="4" required maxlength="500" placeholder="วันนี้เราไปไหน ทำอะไร แล้วรู้สึกยังไงบ้างนะ..."></textarea></label>`,"บันทึกความทรงจำ / Save memory")}<div class="grid">${db.memories.map(m=>`<article class="card"><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><p>♡ ${esc(m.date)}</p><button class="tiny-btn delete" data-del="memories" data-id="${m.id}">ลบ / Delete</button></article>`).join("")}</div>${db.memories.length?"":`<div class="empty">พื้นที่เล็ก ๆ สำหรับเรื่องราวของพวกเรา · Your stories live here ♡</div>`}`);bindAdd("memories",f=>({title:f.title.value,text:f.text.value,date:new Date().toLocaleDateString("th-TH")}));}
 if(page==="settings"){shell(`<div class="page-head"><div><p class="eyebrow">YOUR LITTLE SPACE</p><h2>ตั้งค่า / Settings ⚙</h2><p class="muted">ปรับแต่งพื้นที่ของกลุ่มเรา · Make this space yours</p></div></div>${actionForm("ชื่อกลุ่ม / Group name",`<label>ชื่อที่แสดง / Display name<input name="groupName" maxlength="50" value="${esc(db.groupName)}"></label>`,"บันทึก / Save settings")}<article class="card"><h3>สำรองข้อมูล / Backup</h3><p>ดาวน์โหลดข้อมูลเก็บไว้ เผื่อย้ายเครื่องหรือข้อมูลหาย<br>Download a backup of your trips, notes and photos.</p><div class="card-actions"><button class="primary-btn" id="backup">ดาวน์โหลดไฟล์สำรอง / Export backup</button></div></article><p class="note" style="margin-top:18px">หมายเหตุ: ข้อมูลเก็บในเบราว์เซอร์ของเครื่องนี้เท่านั้น หากล้างข้อมูลเว็บไซต์หรือเปลี่ยนอุปกรณ์ ข้อมูลอาจหายได้ · Data is stored locally in this browser.</p>`);bindAdd("settings",f=>({groupName:f.groupName.value.trim()||"Our little gang"}));document.getElementById("backup").onclick=()=>{let blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"});let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="trip-with-friends-backup.json";a.click();URL.revokeObjectURL(a.href)};}
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(confirm("ต้องการลบรายการนี้หรือไม่? / Delete this item?")){db[b.dataset.del]=db[b.dataset.del].filter(x=>x.id!==b.dataset.id);save();render();}});
}
function bindAdd(collection,make){let form=document.getElementById("entryForm");form.onsubmit=e=>{e.preventDefault();let f=e.target.elements;let item=make(f);if(collection==="settings"){db.groupName=item.groupName}else{db[collection].unshift({id:crypto.randomUUID(),...item})}save();render();toast("บันทึกแล้ว ♡ / Saved!");};}
function bindPhotos(){let form=document.getElementById("entryForm");form.onsubmit=async e=>{e.preventDefault();let f=e.target.elements;for(const file of [...f.files.files]){if(!file.type.startsWith("image/"))continue;let bitmap=await createImageBitmap(file),scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement("canvas");canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);db.photos.unshift({id:crypto.randomUUID(),src:canvas.toDataURL("image/jpeg",.8),caption:f.caption.value})}save();render();toast("เพิ่มรูปแล้ว ♡ / Photos added!");};}
render();
