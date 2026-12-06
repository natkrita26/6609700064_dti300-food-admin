import { useEffect, useState } from 'react';
import { listFoods } from '../api/client.js';

/**
 * หน้า 1 — รายการอาหาร
 *
 * TODO ที่ต้องทำให้ครบตามดีไซน์
 *  - header และแถบหัวเรื่องพร้อมปุ่ม "เพิ่มอาหาร"
 *  - การ์ดค้นหา ใส่ debounce ก่อนยิง API
 *  - ตาราง 4 คอลัมน์ ชื่ออาหาร / วัตถุดิบ / ราคารวมต้นทุน / จัดการ
 *  - empty state เมื่อค้นไม่พบ
 *  - แถบท้ายตาราง จำนวนรายการ และปุ่มแบ่งหน้า
 */
export default function FoodListPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listFoods({ page: 1, pageSize: 10 })
      .then((res) => setRows(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ padding: 32 }}>กำลังโหลด…</p>;

  return (
    <main style={{ padding: 32 }}>
      <h1>รายการอาหาร</h1>
      <p>เชื่อมต่อ API ได้แล้ว พบ {rows.length} รายการ — เริ่มสร้าง UI ตามดีไซน์ได้เลย</p>
      <ul>
        {rows.map((r) => (
          <li key={r.id}>
            {r.name} — ฿ {r.totalCost.toFixed(2)}
          </li>
        ))}
      </ul>
    </main>
  );
}
