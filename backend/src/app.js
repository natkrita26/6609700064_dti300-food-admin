const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const store = require('./store');
const foods = require('./routes/foods');
const ingredients = require('./routes/ingredients');
const { ApiError } = require('./errors');

const DELAY_MS = Number(process.env.DELAY_MS || 0);

const app = express();

app.use(cors());                       // เรียกจาก localhost พอร์ตไหนก็ได้
app.use(express.json());               // อ่าน JSON body
app.use(morgan('dev'));                // log ทุกคำขอลง console

// หน่วงทุกคำขอ เพื่อให้เห็น loading state ของหน้าจอชัด ๆ
app.use((req, res, next) => {
  if (!DELAY_MS) return next();
  setTimeout(next, DELAY_MS);
});

app.get('/api', (req, res) => {
  res.json({
    data: {
      name: 'Mock API — ระบบจัดเก็บข้อมูลอาหารสำเร็จรูป',
      endpoints: [
        'GET    /api/foods?q=&page=&pageSize=',
        'GET    /api/foods/:id',
        'POST   /api/foods',
        'PUT    /api/foods/:id',
        'DELETE /api/foods/:id',
        'GET    /api/ingredients?categories=&q=',
        'GET    /api/ingredient-categories',
        'POST   /api/_reset'
      ]
    }
  });
});

app.use('/api/foods', foods);
app.use('/api', ingredients);

// ตัวช่วยตอนพัฒนา คืนข้อมูลกลับเป็นชุดตั้งต้น
app.post('/api/_reset', (req, res) => {
  store.reset();
  res.json({ data: { reset: true, foods: store.countFoods() } });
});

// ไม่ตรง route ไหนเลย
app.use((req, res) => {
  res.status(404).json({
    error: { message: `${req.method} ${req.originalUrl} ไม่มีใน mock API นี้` }
  });
});

// ตัวจัดการข้อผิดพลาดกลาง ต้องรับ 4 อาร์กิวเมนต์ Express ถึงจะรู้จัก
app.use((err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      error: { message: err.message, ...(err.fields ? { fields: err.fields } : {}) }
    });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'JSON ใน body ไม่ถูกต้อง' } });
  }
  console.error(err);
  res.status(500).json({ error: { message: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' } });
});

module.exports = app;
