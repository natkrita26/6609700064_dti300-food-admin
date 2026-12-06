const express = require('express');
const store = require('../store');

const router = express.Router();

/** 6. GET /api/ingredients?categories=fresh,veg&q=ไก่ — modal เลือกวัตถุดิบ */
router.get('/ingredients', (req, res) => {
  const categories = String(req.query.categories || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const q = String(req.query.q || '').trim();
  const rows = store.listIngredients({ categories, q });
  res.json({ data: rows, meta: { total: rows.length, categories, q } });
});

/** 7. GET /api/ingredient-categories — chip หมวดหมู่ใน modal */
router.get('/ingredient-categories', (req, res) => {
  res.json({ data: store.listCategories() });
});

module.exports = router;
