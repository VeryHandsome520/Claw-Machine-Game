# วิธีการเล่นเกมคีบตุ๊กตา

1. ไปที่โฟลเดอร์ที่มีไฟล์เหล่านี้
2. ดับเบิลคลิกที่ **`index.html`** เพื่อเปิดเกมในเว็บเบราว์เซอร์
3. **วิธีการเล่น**:
    *   คลิก **ปุ่มแนวนอน** (ลูกศรขวา) เพื่อเลื่อนกรงเล็บไปทางขวา
    *   คลิก **ปุ่มแนวตั้ง** (ลูกศรลง) เพื่อปล่อยกรงเล็บลงไปคีบตุ๊กตา
4. **เป้าหมาย**:
    *   คีบตุ๊กตาให้ครบเพื่อผ่านด่าน
    *   มีทั้งหมด 3 ด่าน (เริ่มต้น, ป่า, กลางคืน)
    *   ขอให้สนุก!

---

## 🧠 แนวคิดของเกม (Concept)

เกมนี้จำลอง **ตู้คีบตุ๊กตา (Claw Machine)** ในรูปแบบ Pixel Art บนเว็บเบราว์เซอร์ ผู้เล่นต้องใช้ทักษะการจับเวลาและการสังเกตตำแหน่งเพื่อควบคุมกรงเล็บให้คีบตุ๊กตาได้สำเร็จ โดยมี 3 ด่านที่มีธีมสีและจำนวนตุ๊กตาต่างกัน

---

## 🔧 อัลกอริทึมที่ใช้ (Algorithms)

### 1. Collision Detection — AABB (Axis-Aligned Bounding Box)

ใช้ตรวจจับว่ากรงเล็บทับซ้อนกับตุ๊กตาตัวไหนหรือไม่:

```javascript
const doOverlap = (a, b) => {
  return b.x > a.x && b.x < a.x + a.w && b.y > a.y && b.y < a.y + a.h
}
```

> เปรียบเทียบพิกัด x, y และขนาด w, h ของกล่องสี่เหลี่ยม 2 กล่อง ถ้าทับกัน = คีบได้

### 2. Shuffling — Fisher-Yates–style Random Sort

ใช้สุ่มตำแหน่งตุ๊กตาในแต่ละด่าน:

```javascript
sortedToys = pool.slice(0, toyCount).sort(() => 0.5 - Math.random())
```

> สร้าง pool ของตุ๊กตาจากประเภทที่กำหนดในด่าน แล้วสุ่มเรียงลำดับ

### 3. Trigonometry — มุมการหมุนตุ๊กตา

ใช้ `Math.atan2()` คำนวณมุมที่ตุ๊กตาจะถูกหมุนเมื่อกรงเล็บจับ:

```javascript
const angle = radToDeg(
  Math.atan2(this.y + this.h/2 - clawPos.y, this.x + this.w/2 - clawPos.x)
) - 90
```

> ทำให้ตุ๊กตาเอียงตามทิศทางที่กรงเล็บจับ ดูสมจริง

### 4. Interval-Based Animation

ใช้ `setInterval()` สำหรับเคลื่อนย้ายวัตถุทีละ step:

```javascript
this.interval = setInterval(() => {
  const distance = Math.abs(this[moveKey] - moveTarget) < 10
    ? Math.abs(this[moveKey] - moveTarget) : 10
  this[moveKey] += increment
}, moveTime || 100)
```

> เคลื่อนที่ทีละ 10px ต่อ interval จนถึงเป้าหมาย

### 5. Web Audio API — การสังเคราะห์เสียง

ใช้ Oscillator Node สร้างเสียง "Pop" แบบ real-time:

```javascript
const osc = audioCtx.createOscillator()
osc.frequency.setValueAtTime(880, t)
osc.frequency.exponentialRampToValueAtTime(1760, t + 0.08)
osc.frequency.exponentialRampToValueAtTime(440, t + 0.2)
```

> เริ่มที่ 880Hz → กระโดดขึ้น 1760Hz → ลดลง 440Hz ภายใน 0.3 วินาที

---

## 📊 การใช้อาร์เรย์ (Array Usage)

### 1D Array — อาร์เรย์ 1 มิติ

| อาร์เรย์ | ชนิด | คำอธิบาย |
|----------|------|----------|
| `elements.toys[]` | `Toy[]` | เก็บตุ๊กตาทั้งหมดในด่านปัจจุบัน |
| `sortedToys[]` | `string[]` | ลำดับประเภทตุ๊กตาหลังสุ่ม เช่น `['bear','bunny','robot',...]` |
| `settings.toysPerLevel[]` | `number[]` | จำนวนตุ๊กตาต่อด่าน: `[6, 9, 12]` |
| `bgmTracks[]` | `string[]` | ชื่อไฟล์เพลง: `['Claw Crane Café.mp3', 'Claw Crane Café 2.mp3']` |
| `collectionHistory[]` | `object[]` | ประวัติตุ๊กตาที่เคยคีบได้ (เก็บใน localStorage) |

### 2D / Jagged Array — อาร์เรย์ 2 มิติ (ซ้อนกัน)

| อาร์เรย์ | คำอธิบาย |
|----------|----------|
| `levelToyTypes[][]` | ประเภทตุ๊กตาในแต่ละด่าน — อาร์เรย์ของอาร์เรย์ |

```javascript
const levelToyTypes = [
  ['bear', 'bunny', 'robot', 'penguin', 'golem', 'cucumber'], // ด่าน 0
  ['golem', 'cucumber', 'bear'],                               // ด่าน 1
  ['robot', 'penguin', 'golem']                                 // ด่าน 2
]
```

### Object Array — อาร์เรย์ของวัตถุ

```javascript
collectionHistory = [
  { toyType: 'bear', level: 0, ts: 1708350000000 },
  { toyType: 'bunny', level: 1, ts: 1708350060000 },
  ...
]
```

> ใช้เก็บประวัติตุ๊กตาที่เคยคีบได้ทั้งหมดพร้อม timestamp

---

## 🎓 ทักษะและประโยชน์เชิงการศึกษา (Educational Benefits)

### ทักษะที่เสริมสร้าง

| ทักษะ | รายละเอียด |
|-------|-----------|
| 🎯 การประสานมือ-ตา (Hand-Eye Coordination) | ผู้เล่นต้องสังเกตตำแหน่งตุ๊กตาแล้วกดปุ่มให้ตรง |
| ⏱️ การจับเวลา (Timing) | ต้องกด-ปล่อยปุ่มในจังหวะที่ถูกต้อง |
| 🧩 การคิดเชิงกลยุทธ์ (Strategic Thinking) | วางแผนว่าจะคีบตุ๊กตาตัวไหนก่อน-หลัง |
| 🧘 ความอดทน (Patience) | ฝึกความอดทนเมื่อคีบพลาด |
| 📐 การรับรู้เชิงพื้นที่ (Spatial Awareness) | ประเมินระยะห่างระหว่างกรงเล็บกับตุ๊กตา |

### ประโยชน์ด้านการเรียนรู้การเขียนโปรแกรม

| ด้าน | สิ่งที่เรียนรู้ |
|------|----------------|
| OOP (Object-Oriented Programming) | การใช้ Class, Inheritance (`Toy extends WorldObject`) |
| DOM Manipulation | สร้าง/แก้ไข/ลบ Element แบบ dynamic |
| Event Handling | mousedown, mouseup, touchstart, touchend, click |
| State Management | จัดการสถานะเกมผ่าน `settings` object |
| Data Persistence | ใช้ `localStorage` เก็บข้อมูลถาวร |
| Audio Programming | HTML5 Audio API + Web Audio API |
| CSS Animation | Keyframes, Transitions, CSS Variables |
| Game Loop Pattern | ใช้ `setInterval` + callback chain สร้าง animation sequence |
