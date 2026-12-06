/**
 * ตัวห่อ fetch สำหรับคุยกับ backend
 * base url อ่านจาก VITE_API_BASE ถ้าไม่ตั้งจะใช้ /api ซึ่ง vite proxy ส่งต่อให้เอง
 */
const BASE = import.meta.env.VITE_API_BASE || '/api';

/** ข้อผิดพลาดจาก API พร้อม status และ fields สำหรับแสดงใต้ช่องกรอก */
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (res.status === 204) return null;

  const payload = await res.json().catch(() => null);

  if (!res.ok) {
    const err = payload && payload.error ? payload.error : {};
    throw new ApiError(res.status, err.message || 'เรียก API ไม่สำเร็จ', err.fields);
  }
  return payload;
}

const qs = (params) => {
  const s = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') s.set(k, v);
  });
  const str = s.toString();
  return str ? `?${str}` : '';
};

// 1. หน้ารายการอาหาร
export const listFoods = (params) => request(`/foods${qs(params)}`);

// 2. หน้ารายละเอียด และฟอร์มตอนแก้ไข
export const getFood = (id) => request(`/foods/${id}`);

// 3. ฟอร์มตอนเพิ่ม
export const createFood = (body) => request('/foods', { method: 'POST', body });

// 4. ฟอร์มตอนแก้ไข
export const updateFood = (id, body) => request(`/foods/${id}`, { method: 'PUT', body });

// 5. ปุ่มยืนยันการลบในหน้ารายละเอียด
export const deleteFood = (id) => request(`/foods/${id}`, { method: 'DELETE' });

// 6. modal เลือกวัตถุดิบ ต้องส่ง categories เสมอ
export const listIngredients = (params) => request(`/ingredients${qs(params)}`);

// 7. chip หมวดหมู่ใน modal
export const listIngredientCategories = () => request('/ingredient-categories');
