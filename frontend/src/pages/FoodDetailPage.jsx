/**
 * หน้า 4 — รายละเอียดอาหาร
 *
 * TODO ที่ต้องทำให้ครบตามดีไซน์
 *  - ยิง GET /api/foods/:id ตอนเปิดหน้า
 *  - breadcrumb หัวเรื่อง คำอธิบายเมนู และปุ่มลบ/แก้ไข
 *  - ตารางวัตถุดิบ ใช้คอลัมน์ชุดเดียวกับหน้าฟอร์ม พร้อมแถวราคารวม
 *  - คำอธิบายรายแถวแสดงเป็นบรรทัดเล็กใต้ชื่อวัตถุดิบ
 *  - modal ยืนยันการลบ กดยืนยันแล้วยิง DELETE และกลับหน้ารายการ
 */
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getFood, deleteFood } from "../api/client";
import  formatMoney  from "../utils/formatMoney";

import Header from "../components/Layout/header";
import Button from "../components/Base/Button";

import "../styles/Page/FoodDetailPage.css";

const mapFood = (item) => ({
  ...item,
  description: item.description ?? "",
  ingredients: (item.ingredients ?? []).map((row) => ({
    ...row,
    id: row.id ?? row.ingredientId,
    quantity: Number(row.quantity),
    costPerUnit: row.costPerUnit ?? row.unitCost ?? null,
    note: row.note ?? "",
  })),
});

export default function FoodDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const listPath = {
    list: "/",
    edit: (foodId) => `/foods/${foodId}/edit`,
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    getFood(id)
      .then((res) => {
        if (cancelled) return;
        setFood(mapFood(res?.data ?? res));
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Fetch food error:", error);
        setFood(null);
        setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const getLineTotal = (row) => {
    if (!Number.isFinite(row.quantity) || row.costPerUnit == null) return 0;
    return row.quantity * Number(row.costPerUnit);
  };

  const totalCost = food
    ? food.ingredients.reduce((sum, row) => sum + getLineTotal(row), 0)
    : 0;

  const handleEdit = () => {
    navigate(listPath.edit(id));
  };

  const handleOpenDeleteModal = () => {
    setDeleteError("");
    setDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    if (deleting) return;
    setDeleteModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deleting) return;

    setDeleting(true);
    setDeleteError("");

    deleteFood(id)
      .then(() => {
        navigate(listPath.list);
      })
      .catch((error) => {
        console.error("Delete food error:", error);
        setDeleteError("ลบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
        setDeleting(false);
      });
  };

  if (loading || loadError || !food) {
    return (
      <>
        <Header />

        <main className="main-content detail-page">
          <nav className="breadcrumb">
            <Link to={listPath.list}>รายการอาหาร</Link>
          </nav>

          {loading ? (
            <p className="detail-message">กำลังโหลด...</p>
          ) : (
            <div className="detail-message detail-message-error" role="alert">
              <p>โหลดข้อมูลอาหารไม่สำเร็จ</p>
              <Button
                variant="outline"
                onClick={() => setReloadKey((prev) => prev + 1)}
              >
                ลองใหม่
              </Button>
            </div>
          )}
        </main>
      </>
    );
  }
  return (
    <>
      <Header />
      <main className="main-content detail-page">
        <nav className="breadcrumb">
          <Link to={listPath.list}>รายการอาหาร</Link>
          <span> / </span>
          <span>{food.name}</span>
        </nav>

          <div className="detail-heading">
          <div>
            <h1>{food.name}</h1>
            {food.description && <p>{food.description}</p>}
          </div>

          <div className="detail-actions">
            <Button variant="danger-outline" onClick={handleOpenDeleteModal}>
              ลบ
            </Button>

            <Button variant="primary" onClick={handleEdit}>
              แก้ไข
            </Button>
          </div>
        </div>

           <section className="card">
                  <h2>วัตถุดิบ</h2>
        
                  <div className="table-wrapper">
                    <table className="ingredient-table">
                      <thead>
                        <tr>
                          <th>ชื่อวัตถุดิบ</th>
                          <th>ปริมาณ</th>
                          <th>ต้นทุน/หน่วย (บาท)</th>
                          <th>รวม (บาท)</th>
                        </tr>
                      </thead>
        
                      <tbody>
                        {food.ingredients.map((row) => (
                          <tr key={row.id}>
                            <td>
                              <p>{row.name}</p>
                              {row.note.trim() && <small>{row.note}</small>}
                            </td>
                            <td>{row.quantity}</td>
                            <td>฿ {formatMoney(row.costPerUnit)}</td>
                            <td>฿ {formatMoney(getLineTotal(row))}</td>
                          </tr>
                        ))}
                      </tbody>
        
                      <tfoot>
                        <tr>
                          <td colSpan={3}>ราคารวมต้นทุน</td>
                          <td>฿ {formatMoney(totalCost)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </section>
                </main>
            {isDeleteModalOpen && (
        <div className="delete-overlay" onClick={handleCloseDeleteModal}>
          <div
            className="delete-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="delete-title">ลบอาหารนี้หรือไม่</h2>

            <p>ข้อมูลของ “{food.name}” จะหายไปอย่างถาวร และกู้คืนไม่ได้</p>

            {deleteError && <small role="alert">{deleteError}</small>}

            <div className="delete-actions">
              <Button
                variant="outline"
                disabled={deleting}
                onClick={handleCloseDeleteModal}
              >
                ยกเลิก
              </Button>

              <Button
                variant="danger"
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                {deleting ? "กำลังลบ..." : "ยืนยันการลบ"}
              </Button>
            </div>
          </div>
        </div>
      )}    
    </>
  );
}
