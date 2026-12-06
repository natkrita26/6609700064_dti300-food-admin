# Mock API — ระบบจัดเก็บข้อมูลอาหารสำเร็จรูป

Mock API ด้วย **Express** สำหรับข้อสอบ DTI300 ส่วน Frontend ใช้คู่กับดีไซน์ 4 หน้าจอ
วางโครงแบบเดียวกับ API จริง มี router แยกไฟล์ middleware และตัวจัดการ error กลาง
นักศึกษาเรียกใช้ได้เลยโดยไม่ต้องเขียน backend เอง

## เริ่มใช้งาน

ต้องมี Node 18 ขึ้นไป

```bash
npm install
npm start
```

เซิร์ฟเวอร์ขึ้นที่ `http://localhost:3001/api`

| คำสั่ง | ใช้ทำอะไร |
| --- | --- |
| `npm start` | รันปกติ |
| `npm run dev` | รันแบบ watch แก้ไฟล์แล้วรีสตาร์ตเอง |
| `npm run slow` | หน่วงทุกคำขอ 800 ms เพื่อให้เห็น loading state ชัด ๆ |

| ตัวแปรแวดล้อม | ค่าเริ่มต้น | ใช้ทำอะไร |
| --- | --- | --- |
| `PORT` | 3001 | เปลี่ยนพอร์ต |
| `DELAY_MS` | 0 | หน่วงทุกคำขอกี่มิลลิวินาที |

เปิด CORS ไว้แล้ว เรียกจาก `localhost` พอร์ตไหนก็ได้ และ log ทุกคำขอลง console ด้วย morgan

ข้อมูลเก็บในหน่วยความจำ แก้แล้วหายเมื่อปิดเซิร์ฟเวอร์
คืนค่าตั้งต้นระหว่างทางได้ด้วย `POST /api/_reset`

## โครงโปรเจกต์

```
src/
  server.js              จุดเริ่ม เรียก app.listen
  app.js                 ประกอบ Express app, middleware, mount router, error handler
  store.js               ชั้นข้อมูล โหลด db.json คำนวณราคา และกฎ validation
  errors.js              คลาส ApiError สำหรับโยนพร้อมรหัสสถานะ
  routes/
    foods.js             เส้นที่ 1–5
    ingredients.js       เส้นที่ 6–7
data/
  db.json                ข้อมูลตั้งต้น แก้ตรงนี้ได้
requests.http            ตัวอย่างคำขอ เปิดด้วย REST Client ใน VS Code
```

## รายการ endpoint

| # | Method | Path | ใช้ที่หน้า |
| --- | --- | --- | --- |
| 1 | GET | `/api/foods` | รายการอาหาร |
| 2 | GET | `/api/foods/:id` | รายละเอียด และฟอร์มตอนแก้ไข |
| 3 | POST | `/api/foods` | ฟอร์มตอนเพิ่ม |
| 4 | PUT | `/api/foods/:id` | ฟอร์มตอนแก้ไข |
| 5 | DELETE | `/api/foods/:id` | รายละเอียด |
| 6 | GET | `/api/ingredients` | Modal เลือกวัตถุดิบ |
| 7 | GET | `/api/ingredient-categories` | Modal เลือกวัตถุดิบ |
| — | GET | `/api` | หน้าสารบัญ ดูว่ามีเส้นอะไรบ้าง |
| — | POST | `/api/_reset` | ตัวช่วยตอนพัฒนา คืนข้อมูลตั้งต้น |

### 1. GET /api/foods

Query ที่รองรับ `q` คำค้น (ค้นทั้งชื่ออาหารและชื่อวัตถุดิบ) · `page` · `pageSize`

```
GET /api/foods?q=กุ้ง&page=1&pageSize=10
```

`data` เป็นแถวย่อสำหรับตาราง มี `ingredientSummary` และ `totalCost` คิดมาให้แล้ว
`meta` มี `page` `pageSize` `total` `totalPages` สำหรับแถบแบ่งหน้า

### 2. GET /api/foods/:id

อาหาร 1 จานพร้อมวัตถุดิบทุกแถว แต่ละแถวมี `name` `unit` `quantity` `costPerUnit`
`lineTotal` และ `note` ส่วนตัวจานมี `totalCost`

**การคำนวณทำมาให้จากฝั่ง API แล้ว** แต่หน้าฟอร์มยังต้องคำนวณสดระหว่างพิมพ์เอง
เพราะผู้ใช้ยังไม่ได้กดบันทึก

### 3. POST /api/foods · 4. PUT /api/foods/:id

วัตถุดิบส่งฝังไปในก้อนเดียวกัน ไม่มี endpoint แยกสำหรับวัตถุดิบรายแถว

```json
{
  "name": "ข้าวผัดกะเพราไก่",
  "description": "รสจัด เสิร์ฟพร้อมไข่ดาว",
  "ingredients": [
    { "ingredientId": "ing-301", "quantity": 2, "note": "" },
    { "ingredientId": "ing-002", "quantity": 1.5, "note": "บดหยาบ" }
  ]
}
```

ไม่ผ่านกฎจะได้ `422` พร้อมรายชื่อช่องที่ผิด ตรงกับ validation ในดีไซน์

```json
{
  "error": {
    "message": "ข้อมูลไม่ครบหรือไม่ถูกต้อง",
    "fields": {
      "name": "กรุณากรอกชื่ออาหาร",
      "ingredients[0].quantity": "ปริมาณต้องมากกว่า 0"
    }
  }
}
```

### 5. DELETE /api/foods/:id

สำเร็จได้ `204` ไม่มี body · ไม่พบได้ `404`

### 6. GET /api/ingredients

Query ที่รองรับ `categories` คั่นด้วยจุลภาค · `q` คำค้น

```
GET /api/ingredients?categories=fresh,veg&q=ไก่
```

ไม่ส่ง `categories` จะได้วัตถุดิบทั้งหมด แต่ดีไซน์กำหนดให้เลือกหมวดหมู่ก่อน
ช่องค้นหาจึงจะใช้ได้ หน้าจอจึงไม่ควรยิงเส้นนี้จนกว่าผู้ใช้จะติ๊ก chip อย่างน้อย 1 อัน

### 7. GET /api/ingredient-categories

หมวดหมู่สำหรับทำ chip

## รูปแบบคำตอบ

สำเร็จ

```json
{ "data": ... , "meta": { ... } }
```

ผิดพลาด

```json
{ "error": { "message": "...", "fields": { "ชื่อช่อง": "ข้อความ" } } }
```

| สถานะ | เกิดเมื่อ |
| --- | --- |
| 200 | สำเร็จ |
| 201 | สร้างสำเร็จ |
| 204 | ลบสำเร็จ ไม่มี body |
| 400 | JSON ใน body ไม่ถูกต้อง |
| 404 | ไม่พบข้อมูล หรือไม่มี endpoint นี้ |
| 422 | ข้อมูลไม่ผ่านกฎ validation |

## ข้อมูลตัวอย่าง

- อาหาร 5 จาน ตรงกับหน้ารายการในดีไซน์ รวมราคาต้นทุน 51.25 / 68.50 / 112.75 / 95.00 / 58.40 บาท
- วัตถุดิบ 30 รายการ แต่ละรายการมีหน่วยและต้นทุนต่อหน่วย
- `food-001` มีคำอธิบายรายแถวอยู่ 1 แถว ใช้ทดสอบส่วนกางคำอธิบายได้

แก้ข้อมูลตั้งต้นได้ที่ `data/db.json`

## สองเรื่องที่ดีไซน์ยังไม่ได้ตัดสินใจ

1. **หมวดหมู่วัตถุดิบมี 4 ไม่ใช่ 3** ดีไซน์วาง chip ไว้ 3 อันคือ ของสด ผัก ซอส
   แต่เมนูตัวอย่างใช้ข้าวสวย เส้นจันท์ กะทิ ถั่วลิสง ซึ่งไม่เข้าทั้งสามหมวด
   mock จึงเพิ่มหมวด `dry` ของแห้งและอื่น ๆ เข้ามา ต้องเลือกว่าจะเพิ่ม chip
   ที่ 4 ในดีไซน์ หรือย้ายของพวกนี้ไปอยู่หมวดเดิม
2. **หน่วยของปริมาณไม่ได้แสดงบนหน้าจอ** ดีไซน์ตัดคอลัมน์หน่วยออกไปแล้ว
   แต่ API ยังส่ง `unit` มาให้ ถ้าอยากให้ผู้ใช้เข้าใจว่า "1.5" คืออะไร
   เอา `unit` ไปต่อท้ายปริมาณได้เลย

## ทดสอบเร็ว ๆ

```bash
curl http://localhost:3001/api/foods
curl http://localhost:3001/api/foods/food-001
curl "http://localhost:3001/api/ingredients?categories=fresh&q=ไก่"
curl -X POST http://localhost:3001/api/foods \
  -H "Content-Type: application/json" \
  -d '{"name":"ทดสอบ","ingredients":[{"ingredientId":"ing-001","quantity":1}]}'
```

หรือเปิด `requests.http` ใน VS Code แล้วกด Send Request ทีละเส้น
