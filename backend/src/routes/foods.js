const express = require('express');
const store = require('../store');
const { notFound, unprocessable } = require('../errors');

const router = express.Router();

/** 1. GET /api/foods?q=&page=&pageSize=  — หน้ารายการอาหาร */
router.get('/', (req, res) => {
  const q = String(req.query.q || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.max(1, Number(req.query.pageSize) || 10);
  const { rows, meta } = store.listFoods({ q, page, pageSize });
  res.json({ data: rows, meta });
});

/** 3. POST /api/foods — ฟอร์มตอนเพิ่ม */
router.post('/', (req, res) => {
  const fields = store.validateFood(req.body);
  if (Object.keys(fields).length) throw unprocessable(fields);
  const food = store.createFood(req.body);
  res.status(201).json({ data: store.expandFood(food) });
});

/** 2. GET /api/foods/:id — หน้ารายละเอียด และฟอร์มตอนแก้ไข */
router.get('/:id', (req, res) => {
  const food = store.findFood(req.params.id);
  if (!food) throw notFound(`ไม่พบอาหารรหัส ${req.params.id}`);
  res.json({ data: store.expandFood(food) });
});

/** 4. PUT /api/foods/:id — ฟอร์มตอนแก้ไข */
router.put('/:id', (req, res) => {
  const current = store.findFood(req.params.id);
  if (!current) throw notFound(`ไม่พบอาหารรหัส ${req.params.id}`);

  const merged = {
    name: req.body.name !== undefined ? req.body.name : current.name,
    description:
      req.body.description !== undefined ? req.body.description : current.description,
    ingredients:
      req.body.ingredients !== undefined ? req.body.ingredients : current.ingredients
  };
  const fields = store.validateFood(merged);
  if (Object.keys(fields).length) throw unprocessable(fields);

  const food = store.updateFood(req.params.id, merged);
  res.json({ data: store.expandFood(food) });
});

/** 5. DELETE /api/foods/:id — หน้ารายละเอียด */
router.delete('/:id', (req, res) => {
  const removed = store.deleteFood(req.params.id);
  if (!removed) throw notFound(`ไม่พบอาหารรหัส ${req.params.id}`);
  res.status(204).end();
});

module.exports = router;
