# DTI300 — ระบบจัดเก็บข้อมูลอาหารสำเร็จรูป

โจทย์สอบปฏิบัติส่วน Frontend ของวิชา DTI300
repo นี้มีสองโปรเจกต์อยู่ด้วยกัน backend เตรียมไว้ให้ครบแล้ว นักศึกษาทำเฉพาะ frontend

```
dti300-food-admin/
├── backend/     Mock API ด้วย Express — เตรียมไว้ให้แล้ว ไม่ต้องแก้
└── frontend/    React + Vite — โครงเปล่า นี่คือส่วนที่ต้องทำ
```

## ต้องมีอะไรก่อน

Node 18 ขึ้นไป ตรวจด้วย `node -v`

## รันทั้งสองโปรเจกต์

ต้องเปิด **สอง terminal** แล้วรันคู่กัน

### Terminal ที่ 1 — backend

```bash
cd backend
npm install
npm start
```

ขึ้นที่ `http://localhost:3001/api`
เปิดดูในเบราว์เซอร์จะเห็นรายการ endpoint ทั้งหมด

### Terminal ที่ 2 — frontend

```bash
cd frontend
npm install
npm run dev
```

ขึ้นที่ `http://localhost:5173`

เปิดหน้าเว็บแล้วถ้าเห็นรายการอาหาร 5 เมนูพร้อมราคา แปลว่าเชื่อมต่อกันเรียบร้อย

> ไม่ต้องตั้งค่า CORS หรือ base url เอง `vite.config.js` ตั้ง proxy ไว้แล้ว
> ยิง `/api/...` จากหน้าเว็บได้ตรง ๆ vite จะส่งต่อไปที่พอร์ต 3001 ให้

## คำสั่งที่ใช้บ่อย

| ที่ไหน | คำสั่ง | ทำอะไร |
| --- | --- | --- |
| backend | `npm start` | รัน API |
| backend | `npm run dev` | รันแบบ watch แก้ไฟล์แล้วรีสตาร์ตเอง |
| backend | `npm run slow` | หน่วงทุกคำขอ 800 ms ไว้ทดสอบ loading state |
| frontend | `npm run dev` | รัน dev server |
| frontend | `npm run build` | build ขึ้น production |
| frontend | `npm run preview` | เปิดดูผล build |

## โครง frontend ที่เตรียมไว้ให้

```
frontend/src/
├── main.jsx                          ตั้ง BrowserRouter และโหลด css
├── App.jsx                           เส้นทางทั้งหมด 4 หน้า
├── api/client.js                     ตัวห่อ fetch ครบทั้ง 7 endpoint พร้อม ApiError
├── pages/
│   ├── FoodListPage.jsx              หน้า 1 — ต่อ API ไว้ให้แล้วเป็นตัวอย่าง
│   ├── FoodFormPage.jsx              หน้า 2 — โครงเปล่า
│   └── FoodDetailPage.jsx            หน้า 4 — โครงเปล่า
├── components/
│   └── IngredientPickerModal.jsx     หน้า 3 — โครงเปล่า
└── styles/
    ├── tokens.css                    สี ขนาด ระยะ จากดีไซน์ ครบทุกค่า
    └── base.css                      รีเซ็ตขั้นต่ำ ฟอนต์ และวง focus
```

ทุกไฟล์ที่เป็นโครงเปล่ามีคอมเมนต์หัวไฟล์บอกไว้ว่าต้องทำอะไรบ้างตามดีไซน์

**ใช้ตัวแปรใน `tokens.css` แทนการพิมพ์รหัสสีเอง** เช่น

```css
background: var(--color-surface);
border: 1px solid var(--color-border);
border-radius: var(--radius-card);
```

### เส้นทางของหน้าจอ

| URL | หน้า |
| --- | --- |
| `/foods` | รายการอาหาร |
| `/foods/new` | ฟอร์มเพิ่มอาหาร |
| `/foods/:id` | รายละเอียดอาหาร |
| `/foods/:id/edit` | ฟอร์มแก้ไขอาหาร |

Modal เลือกวัตถุดิบไม่มี URL ของตัวเอง เป็น state ที่เปิดทับบนหน้าฟอร์ม

### เรียก API อย่างไร

```jsx
import { listFoods, createFood, ApiError } from '../api/client.js';

const res = await listFoods({ q: 'กุ้ง', page: 1, pageSize: 10 });
console.log(res.data, res.meta);

try {
  await createFood({ name: 'ผัดกะเพรา', ingredients: [...] });
} catch (err) {
  if (err instanceof ApiError && err.status === 422) {
    // err.fields = { name: '...', 'ingredients[0].quantity': '...' }
    setErrors(err.fields);
  }
}
```

## API

7 เส้น รายละเอียดทั้งหมดอยู่ใน [`backend/README.md`](./backend/README.md)

| # | Method | Path | ใช้ที่หน้า |
| --- | --- | --- | --- |
| 1 | GET | `/api/foods` | รายการอาหาร |
| 2 | GET | `/api/foods/:id` | รายละเอียด และฟอร์มตอนแก้ไข |
| 3 | POST | `/api/foods` | ฟอร์มตอนเพิ่ม |
| 4 | PUT | `/api/foods/:id` | ฟอร์มตอนแก้ไข |
| 5 | DELETE | `/api/foods/:id` | รายละเอียด |
| 6 | GET | `/api/ingredients` | Modal เลือกวัตถุดิบ |
| 7 | GET | `/api/ingredient-categories` | Modal เลือกวัตถุดิบ |

ข้อมูลเก็บในหน่วยความจำ ปิดเซิร์ฟเวอร์แล้วหาย
คืนค่าตั้งต้นระหว่างทางได้ด้วย `curl -X POST http://localhost:3001/api/_reset`

## ติดปัญหาบ่อย

| อาการ | สาเหตุและทางแก้ |
| --- | --- |
| หน้าเว็บขึ้นว่าโหลดไม่ได้ | ยังไม่ได้รัน backend เปิด terminal ที่ 1 ให้เรียบร้อยก่อน |
| `EADDRINUSE` พอร์ตชน | มีโปรเซสเดิมค้างอยู่ ปิดด้วย `npx kill-port 3001` หรือเปลี่ยนพอร์ตด้วย `PORT=3002 npm start` |
| แก้ `data/db.json` แล้วไม่เปลี่ยน | ต้องรีสตาร์ต backend หรือใช้ `npm run dev` |
| ข้อมูลเพี้ยนหลังทดสอบลบ | ยิง `POST /api/_reset` คืนค่าตั้งต้น |
| ฟอนต์ไทยไม่ขึ้น | `base.css` โหลด Noto Sans Thai จาก Google Fonts ต้องต่อเน็ตอยู่ |

