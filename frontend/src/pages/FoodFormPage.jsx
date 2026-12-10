/**
 * หน้า 2 — ฟอร์มเพิ่ม/แก้ไขอาหาร  (50 คะแนน ส่วนที่หนักที่สุด)
 *
 * TODO ที่ต้องทำให้ครบตามดีไซน์
 *  - โหมด edit ต้องยิง GET /api/foods/:id มาเติมค่าตั้งต้น
 *  - ช่องชื่ออาหาร และ textarea คำอธิบายเมนู
 *  - ตารางวัตถุดิบ ชื่อและต้นทุน/หน่วยเป็นแบบอ่านอย่างเดียว
 *  - คอลัมน์รวม = ปริมาณ × ต้นทุน/หน่วย คำนวณสดระหว่างพิมพ์
 *  - เลือกหลายแถว select all และปุ่มลบที่เลือก
 *  - กางคำอธิบายรายแถว แยกอิสระต่อแถว
 *  - empty state ของตาราง
 *  - validation ทุกกฎ และแถบสรุปข้อผิดพลาดด้านบน
 *  - ปุ่มบันทึกยิง POST หรือ PUT แล้วพาไปหน้ารายละเอียด
 *  - ถ้า API คืน 422 ให้ map err.fields ลงแต่ละช่อง
 */
import { useState } from "react";
import { Trash, Plus } from "lucide-react";

import Field from "../components/Base/Field";
import Input from "../components/Base/Input";
import TextArea from "../components/Base/TextArea";
import Header from "../components/Layout/header";
import Choice from "../components/Base/Choice";
import Button from "../components/Base/Button.jsx";
import IngredientPickerModal from "../components/IngredientPickerModal.jsx";

import "../styles/Page/FoodFormPage.css";

export default function FoodFormPage({ mode }) {
  const [foodName, setFoodName] = useState("");
  const [desc, setDesc] = useState("");
  const [rows, setRows] = useState([]);
  const [isIngredientModalOpen, setIngredientModalOpen] = useState(false);

  const handleCloseIngredientModal = () => {
    setIngredientModalOpen(false);
  };
  const handleOpenIngredientModal = () => {
    setIngredientModalOpen(true);
  };

  return (
    <>
      <Header />

      <main className="main-content">
        <div className="page-heading">
          <span className="breadcrumb">← กลับไปรายการอาหาร</span>

          <h1>{mode === "edit" ? "แก้ไขอาหาร" : "เพิ่มอาหาร"}</h1>

          <p>กรอกชื่ออาหารและวัตถุดิบ ช่องที่มี * จำเป็นต้องกรอก</p>
        </div>

        <section className="card food-info-card">
          <h2>ข้อมูลอาหาร</h2>

          <Field label="ชื่ออาหาร" required={true}>
            <Input
              placeholder="เช่น ข้าวผัดกะเพราไก่"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
            />
          </Field>

          <Field label="คำอธิบายเมนู">
            <TextArea
              placeholder="อธิบายเมนูสั้น ๆ เช่น รสชาติ หรือวิธีการเสิร์ฟ"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </Field>
        </section>

        <section className="card ingredient-card">
          <div className="ingredient-heading">
            <h2>วัตถุดิบ *</h2>

            <p>
              วัตถุดิบเลือกจากข้อมูลในระบบ
              ชื่อและต้นทุน/หน่วยจึงแก้ในหน้านี้ไม่ได้ คอลัมน์รวมคำนวณจาก ปริมาณ
              × ต้นทุน/หน่วย
            </p>
          </div>

          <div className="table-wrapper">
            <table className="ingredient-table">
              <thead>
                <tr>
                  <th className="checkbox-column">
                    <Choice checked={false} readOnly variant="ghost" />
                  </th>

                  <th>ชื่อวัตถุดิบ</th>

                  <th>ปริมาณ</th>

                  <th>ต้นทุน/หน่วย (บาท)</th>

                  <th>รวม (บาท)</th>
                </tr>
              </thead>

              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty-state">
                      <div className="empty-content">
                        <Trash size={40} strokeWidth={1.7} />
                        <strong>ยังไม่มีวัตถุดิบ</strong>
                        <p>
                          เลือกวัตถุดิบจากระบบเพื่อระบุส่วนประกอบของอาหารนี้
                        </p>
                        <Button
                          variant="outline"
                          icon={
                            <Plus
                              size={18}
                            />
                          }
                          onClick={handleOpenIngredientModal}
                        >
                          เพิ่มวัตถุดิบ
                        </Button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <Choice checked={false} variant="ghost" />
                      </td>

                      <td>{row.name}</td>

                      <td>{row.quantity}</td>

                      <td>{row.costPerUnit}</td>

                      <td>{(row.quantity * row.costPerUnit).toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="ingredient-actions">
            <Button
              variant="outline"
              icon={<Plus size={18} />}
            >
              เพิ่มวัตถุดิบ
            </Button>

            <Button variant="ghost" disabled={true}>
              ลบที่เลือก (0)
            </Button>
          </div>
        </section>

        <div className="form-actions">
          <Button variant="outline">ยกเลิก</Button>

          <Button variant="primary">บันทึกอาหาร</Button>
        </div>
      </main>
      <IngredientPickerModal
        open={isIngredientModalOpen}
        onClose={handleCloseIngredientModal}
        onConfirm={(selectedIngredients) => {
          console.log(selectedIngredients);
          setIngredientModalOpen(false);
        }}
      />
    </>
  );
}
