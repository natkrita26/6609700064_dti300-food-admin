import { Routes, Route, Navigate } from 'react-router-dom';
import FoodListPage from './pages/FoodListPage.jsx';
import FoodFormPage from './pages/FoodFormPage.jsx';
import FoodDetailPage from './pages/FoodDetailPage.jsx';

/**
 * เส้นทางทั้งหมดของระบบ ตรงกับ 4 หน้าจอในดีไซน์
 *   /foods            หน้า 1 รายการอาหาร
 *   /foods/new        หน้า 2 ฟอร์มเพิ่ม
 *   /foods/:id/edit   หน้า 2 ฟอร์มแก้ไข
 *   /foods/:id        หน้า 4 รายละเอียด
 * ส่วน modal เลือกวัตถุดิบ (หน้า 3) ไม่มีเส้นทางของตัวเอง
 * เพราะเป็น state ที่เปิดทับอยู่บนหน้าฟอร์ม
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/foods" replace />} />
      <Route path="/foods" element={<FoodListPage />} />
      <Route path="/foods/new" element={<FoodFormPage mode="create" />} />
      <Route path="/foods/:id" element={<FoodDetailPage />} />
      <Route path="/foods/:id/edit" element={<FoodFormPage mode="edit" />} />
      <Route path="*" element={<p style={{ padding: 32 }}>ไม่พบหน้านี้</p>} />
    </Routes>
  );
}
