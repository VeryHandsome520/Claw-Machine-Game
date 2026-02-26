# 🕹️ Claw Machine Game — เกมคีบตุ๊กตา

เกมจำลองตู้คีบตุ๊กตาแบบ Pixel Art เล่นผ่านเว็บเบราว์เซอร์ พัฒนาด้วย HTML, CSS และ JavaScript ล้วน

## 📁 โครงสร้างไฟล์

| ไฟล์ | คำอธิบาย |
|------|----------|
| `index.html` | โครงสร้างหน้าเว็บ — ตัวเครื่องคีบ, ปุ่มควบคุม, Settings panel, Cabinet overlay, Modal |
| `style.css` | สไตล์ทั้งหมด — Pixel-art sprites (base64), ธีมสี 3 ด่าน, Animation, UI panels |
| `script.js` | ลอจิกเกมทั้งหมด — ระบบเสียง, การควบคุมกรงเล็บ, การคีบ/เก็บตุ๊กตา, ระบบด่าน, Settings, Cabinet |
| `Claw Crane Café.mp3` | เพลงประกอบ (Track 1) — ใช้ในด่าน 0 และ 2 |
| `Claw Crane Café 2.mp3` | เพลงประกอบ (Track 2) — ใช้ในด่าน 1 (ป่า) |
| `INSTRUCTIONS.md` | คำอธิบายแนวคิด อัลกอริทึม และประโยชน์เชิงการศึกษา |
| `README.md` | ไฟล์นี้ |

## 🚀 วิธีเปิดเกม

1. ดับเบิลคลิก `index.html` เพื่อเปิดในเบราว์เซอร์
2. คลิกที่หน้าจอครั้งแรกเพื่อเริ่มเพลงประกอบ (Browser Autoplay Policy)

## 🎮 วิธีเล่น

1. **ปุ่มแนวนอน** (ขวา) → กดค้างเพื่อเลื่อนกรงเล็บไปทางขวา ปล่อยเพื่อหยุด
2. **ปุ่มแนวตั้ง** (ซ้าย) → กดค้างเพื่อยกกรงเล็บขึ้น ปล่อยเพื่อหย่อนลงคีบ
3. ตุ๊กตาที่คีบได้จะตกลงมาด้านล่าง → คลิกเพื่อเก็บ (มีเสียงเอฟเฟค)
4. คีบครบตามจำนวน → ผ่านด่าน!

## ⚙️ ฟีเจอร์

| ฟีเจอร์ | รายละเอียด |
|---------|-----------|
| 🎵 ดนตรีประกอบ | 2 แทร็ก เปลี่ยนตามด่าน |
| 🔊 เสียงเอฟเฟค | เสียง Pop เมื่อกดดูตุ๊กตาที่คีบได้ (Web Audio API) |
| ⚙️ ตั้งค่า | ปรับระดับเสียงดนตรีและเอฟเฟคได้ (0-100%) แยกกัน (จำค่าไว้) |
| 🗄️ ตู้เก็บตุ๊กตา | แสดงตุ๊กตาทั้งหมดที่เคยคีบได้ (เก็บใน localStorage) |
| 🎨 3 ธีม | เริ่มต้น (ฟ้า), ป่า (เขียว), กลางคืน (น้ำเงินเข้ม) |

## 🛠️ เทคโนโลยี

- **HTML5** — โครงสร้างหน้าเว็บ
- **CSS3** — Pixel-art sprites (base64), CSS Variables, Keyframe Animations
- **JavaScript (ES6+)** — Classes, Arrow Functions, Template Literals
- **Web Audio API** — สร้างเสียงเอฟเฟคแบบ Synthesized
- **localStorage** — เก็บการตั้งค่าและประวัติตุ๊กตา

## 📐 สถาปัตยกรรมโค้ด

```
script.js
├── Audio System (BGM + SFX)
├── Settings Panel (UI + localStorage)
├── Collection Cabinet (UI + localStorage)
├── Class: Button         — ปุ่มกดพร้อม lock/unlock
├── Class: WorldObject    — วัตถุในเกมที่เคลื่อนที่ได้
├── Class: Toy extends WorldObject — ตุ๊กตาแต่ละตัว
├── Game Setup            — สร้าง armJoint, vertRail, arm
├── Level System          — loadLevel(), nextLevel(), restartGame()
└── Controls              — horiBtn, vertBtn
```
