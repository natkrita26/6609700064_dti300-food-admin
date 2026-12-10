# DTI300 — ระบบจัดเก็บข้อมูลอาหารสำเร็จรูป (Food Admin)

ระบบจัดเก็บและบริหารจัดการข้อมูลอาหารสำเร็จรูป พัฒนาขึ้นเป็นส่วนหนึ่งของการสอบปฏิบัติรายวิชา DTI300 โดยมีวัตถุประสงค์เพื่อพัฒนา Frontend Web Application สำหรับจัดการข้อมูลอาหาร วัตถุดิบ และต้นทุนของอาหาร ผ่าน REST API ที่เตรียมไว้ให้

โปรเจกต์ประกอบด้วย 2 ส่วน ได้แก่ Backend สำหรับให้บริการ Mock API และ Frontend สำหรับแสดงผลและจัดการข้อมูล โดยการพัฒนาครั้งนี้ดำเนินการในส่วน Frontend เป็นหลัก

## Project Structure

```text
dti300-food-admin/
├── backend/                       # Mock API ด้วย Express (เตรียมไว้ให้)
│
├── frontend/                      # React + Vite Application
│   ├── public/
│   │
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js          # API Client สำหรับเรียกใช้งาน Backend
│   │   │
│   │   ├── components/
│   │   │   ├── Base/              # Reusable UI Components
│   │   │   │   ├── Breadcrumb.jsx
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Choice.jsx
│   │   │   │   ├── Field.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   └── TextArea.jsx
│   │   │   │
│   │   │   ├── Layout/
│   │   │   │   └── Header.jsx
│   │   │   │
│   │   │   └── IngredientPickerModal.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── FoodListPage.jsx
│   │   │   ├── FoodFormPage.jsx
│   │   │   └── FoodDetailPage.jsx
│   │   │
│   │   ├── styles/
│   │   │   ├── Components/
│   │   │   ├── layout/
│   │   │   ├── Page/
│   │   │   ├── base.css
│   │   │   └── tokens.css
│   │   │
│   │   ├── utils/
│   │   │   └── formatMoney.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
└── README.md
```

## Installation & Setup

### Prerequisites

ตรวจสอบให้แน่ใจว่าได้ติดตั้งเครื่องมือต่อไปนี้แล้ว

- Node.js เวอร์ชัน 18 ขึ้นไป
- npm

ตรวจสอบเวอร์ชัน Node.js:

```bash
node -v
npm -v
```

### Running the Application

โปรเจกต์ต้องเปิดใช้งาน Backend และ Frontend พร้อมกัน โดยใช้ Terminal แยกกัน 2 หน้าต่าง

**Terminal 1 — Backend**

```bash
cd backend
npm install
npm run dev
```

Backend API จะทำงานที่:

```text
http://localhost:3001/api
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm install
npm run dev
```

Frontend จะทำงานที่:

```text
http://localhost:5173
```

เปิด Browser แล้วเข้าใช้งานผ่าน URL ดังกล่าว

หากหน้าเว็บสามารถแสดงรายการอาหารและราคาได้ แสดงว่า Frontend สามารถเชื่อมต่อกับ Backend API ได้เรียบร้อยแล้ว

## Application Routes

ระบบใช้ React Router ในการจัดการเส้นทางระหว่างหน้าเว็บไซต์

| URL | Page | Description |
|---|---|---|
| `/foods` | Food List | แสดงรายการอาหาร |
| `/foods/new` | Food Form | เพิ่มรายการอาหาร |
| `/foods/:id` | Food Detail | แสดงรายละเอียดอาหาร |
| `/foods/:id/edit` | Food Form | แก้ไขรายการอาหาร |

**หมายเหตุ:** Ingredient Picker Modal เป็น Component ที่เปิดใช้งานภายในหน้า Food Form โดยไม่ต้องกำหนด URL แยก

## API Integration

ระบบเชื่อมต่อกับ Backend ผ่าน REST API โดยรวมการเรียกใช้งานไว้ใน `src/api/client.js` เพื่อให้แต่ละหน้าสามารถเรียกใช้ API ได้อย่างเป็นระบบ

### API Endpoints

| No. | Method | Endpoint | Description |
|---|---|---|---|
| 1 | GET | `/api/foods` | ดึงรายการอาหาร |
| 2 | GET | `/api/foods/:id` | ดึงรายละเอียดอาหาร |
| 3 | POST | `/api/foods` | เพิ่มรายการอาหาร |
| 4 | PUT | `/api/foods/:id` | แก้ไขรายการอาหาร |
| 5 | DELETE | `/api/foods/:id` | ลบรายการอาหาร |
| 6 | GET | `/api/ingredients` | ดึงรายการวัตถุดิบ |
| 7 | GET | `/api/ingredient-categories` | ดึงหมวดหมู่วัตถุดิบ |

รายละเอียด Request และ Response ของแต่ละ Endpoint สามารถดูเพิ่มเติมได้ที่ `backend/README.md`

## Design & Styling

ระบบจัดการ Stylesheet โดยแยกตามประเภทของ Component และ Page เพื่อให้ง่ายต่อการดูแลและปรับปรุง

- **Design Tokens:** กำหนดสี ขนาด ระยะห่าง และ Border Radius ไว้ใน `tokens.css`
- **Base Styles:** กำหนดรูปแบบพื้นฐานของเว็บไซต์ใน `base.css`
- **Component Styles:** จัดการ CSS ของ Reusable Components
- **Layout Styles:** จัดการรูปแบบ Header และ Layout
- **Page Styles:** จัดการ CSS เฉพาะแต่ละหน้า

ตัวอย่างการใช้งาน Design Tokens:

```css
background: var(--color-surface);
border: 1px solid var(--color-border);
border-radius: var(--radius-card);
```

## Utility Functions

ระบบแยกฟังก์ชันที่ใช้ร่วมกันไว้ใน `src/utils/` เพื่อลดการเขียนโค้ดซ้ำ

| File | Description |
|---|---|
| `formatMoney.js` | จัดรูปแบบตัวเลขทางการเงินให้แสดงผลตามรูปแบบที่กำหนด |

## Available Scripts

| Location | Command | Description |
|---|---|---|
| Backend | `npm start` | เริ่มต้น Mock API Server |
| Backend | `npm run dev` | เริ่มต้น Server แบบ Watch |
| Backend | `npm run slow` | จำลอง API Response Delay 800 ms |
| Frontend | `npm run dev` | เริ่มต้น Vite Development Server |
| Frontend | `npm run build` | Build สำหรับ Production |
| Frontend | `npm run preview` | Preview ผลลัพธ์จาก Production Build |

## Troubleshooting

| Problem | Solution |
|---|---|
| หน้าเว็บไม่สามารถโหลดข้อมูลได้ | ตรวจสอบว่า Backend Server ทำงานอยู่ที่ Port 3001 |
| Port 3001 ถูกใช้งานอยู่ (`EADDRINUSE`) | ตรวจสอบและปิด Process ที่ใช้งาน Port ดังกล่าว |
| ข้อมูลไม่เปลี่ยนแปลงหลังแก้ไข Database | Restart Backend Server หรือใช้คำสั่ง `npm run dev` |
| ข้อมูลเปลี่ยนแปลงหลังทดสอบลบ | ใช้ Reset API เพื่อคืนค่าข้อมูลเริ่มต้น |
| ฟอนต์ภาษาไทยไม่แสดงผล | ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต เนื่องจากโหลด Noto Sans Thai จาก Google Fonts |

## Project Information

| Item | Detail |
|---|---|
| Course | DTI300 |
| Project | Food Admin |
| Application Type | Frontend Web Application |
| Frontend Framework | React.js |
| Build Tool | Vite |
| Backend | Express Mock API |

**Development Scope:** Frontend Application