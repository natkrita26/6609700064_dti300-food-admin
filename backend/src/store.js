/**
 * ชั้นข้อมูล — โหลดจาก data/db.json เก็บไว้ในหน่วยความจำ
 * ในของจริงส่วนนี้จะเป็น database layer หรือ repository
 */
const fs = require('node:fs');
const path = require('node:path');

const SEED_PATH = path.join(__dirname, '..', 'data', 'db.json');

let db = readSeed();

function readSeed() {
  return JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
}

function reset() {
  db = readSeed();
  return db;
}

const money = (n) => Math.round(n * 100) / 100;

// ------------------------------------------------------------------ ingredient
function listCategories() {
  return db.ingredientCategories;
}

function ingredientById(id) {
  return db.ingredients.find((i) => i.id === id) || null;
}

function listIngredients({ categories = [], q = '' } = {}) {
  let rows = db.ingredients;
  if (categories.length) rows = rows.filter((i) => categories.includes(i.categoryId));
  if (q) rows = rows.filter((i) => i.name.includes(q));
  return rows;
}

// ----------------------------------------------------------------------- food
/** ผูกข้อมูลวัตถุดิบเข้ากับแถวในจาน แล้วคิดราคาให้เสร็จจากฝั่ง API */
function expandFood(food) {
  const ingredients = food.ingredients.map((row) => {
    const master = ingredientById(row.ingredientId);
    const costPerUnit = master ? master.costPerUnit : null;
    return {
      ingredientId: row.ingredientId,
      name: master ? master.name : '(ไม่พบวัตถุดิบ)',
      unit: master ? master.unit : null,
      quantity: row.quantity,
      costPerUnit,
      lineTotal: costPerUnit === null ? null : money(row.quantity * costPerUnit),
      note: row.note || ''
    };
  });
  return {
    id: food.id,
    name: food.name,
    description: food.description || '',
    ingredients,
    totalCost: money(ingredients.reduce((s, r) => s + (r.lineTotal || 0), 0)),
    createdAt: food.createdAt,
    updatedAt: food.updatedAt
  };
}

/** แถวย่อสำหรับหน้ารายการ ไม่ต้องส่งวัตถุดิบทั้งก้อน */
function toListRow(food) {
  const full = expandFood(food);
  const names = full.ingredients.map((r) => r.name);
  return {
    id: full.id,
    name: full.name,
    ingredientNames: names,
    ingredientSummary:
      names.slice(0, 3).join(', ') +
      (names.length > 3 ? ` และอีก ${names.length - 3} รายการ` : ''),
    totalCost: full.totalCost,
    updatedAt: full.updatedAt
  };
}

function listFoods({ q = '', page = 1, pageSize = 10 } = {}) {
  let rows = db.foods.map(toListRow);
  if (q) {
    rows = rows.filter(
      (r) => r.name.includes(q) || r.ingredientNames.some((n) => n.includes(q))
    );
  }
  const total = rows.length;
  const start = (page - 1) * pageSize;
  return {
    rows: rows.slice(start, start + pageSize),
    meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) }
  };
}

function findFood(id) {
  return db.foods.find((f) => f.id === id) || null;
}

function nextFoodId() {
  const nums = db.foods
    .map((f) => Number(String(f.id).replace(/\D/g, '')))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `food-${String(next).padStart(3, '0')}`;
}

function normaliseRows(rows) {
  return rows.map((r) => ({
    ingredientId: r.ingredientId,
    quantity: Number(r.quantity),
    note: typeof r.note === 'string' ? r.note : ''
  }));
}

function createFood({ name, description, ingredients }) {
  const now = new Date().toISOString();
  const food = {
    id: nextFoodId(),
    name: name.trim(),
    description: (description || '').trim(),
    ingredients: normaliseRows(ingredients),
    createdAt: now,
    updatedAt: now
  };
  db.foods.push(food);
  return food;
}

function updateFood(id, { name, description, ingredients }) {
  const i = db.foods.findIndex((f) => f.id === id);
  if (i === -1) return null;
  db.foods[i] = {
    ...db.foods[i],
    name: name.trim(),
    description: (description || '').trim(),
    ingredients: normaliseRows(ingredients),
    updatedAt: new Date().toISOString()
  };
  return db.foods[i];
}

function deleteFood(id) {
  const i = db.foods.findIndex((f) => f.id === id);
  if (i === -1) return false;
  db.foods.splice(i, 1);
  return true;
}

/** กฎเดียวกับ validation ในดีไซน์หน้าฟอร์ม */
function validateFood(body) {
  const fields = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) fields.name = 'กรุณากรอกชื่ออาหาร';

  const rows = Array.isArray(body.ingredients) ? body.ingredients : [];
  if (rows.length === 0) fields.ingredients = 'กรุณาเพิ่มวัตถุดิบอย่างน้อย 1 รายการ';

  rows.forEach((r, i) => {
    if (!r || !ingredientById(r.ingredientId)) {
      fields[`ingredients[${i}].ingredientId`] = 'ไม่พบวัตถุดิบนี้ในระบบ';
    }
    const q = Number(r && r.quantity);
    if (!r || r.quantity === '' || r.quantity === undefined || Number.isNaN(q)) {
      fields[`ingredients[${i}].quantity`] = 'กรุณากรอกปริมาณ';
    } else if (q <= 0) {
      fields[`ingredients[${i}].quantity`] = 'ปริมาณต้องมากกว่า 0';
    }
  });

  return fields;
}

module.exports = {
  reset,
  countFoods: () => db.foods.length,
  listCategories,
  listIngredients,
  ingredientById,
  listFoods,
  findFood,
  createFood,
  updateFood,
  deleteFood,
  expandFood,
  validateFood
};
