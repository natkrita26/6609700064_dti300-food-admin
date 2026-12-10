import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { listFoods } from "../api/client.js";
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
import { Plus } from "lucide-react";

import Header from "../components/Layout/header.jsx";
import Button from "../components/Base/Button.jsx";
import Field from "../components/Base/Field.jsx";
import Input from "../components/Base/Input.jsx";

import "../styles/Page/FoodListPagestyle.css";

export default function FoodListPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebounceSearch] = useState("");

  const navigate = useNavigate();

  const DEBOUNCE_MS = 300;

  const listPath = {
    detail: (id) => `/foods/${id}`,
    edit: (id) => `/foods/${id}/edit`,
  };

  const [meta, setMeta] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounceSearch(search.trim());
      setCurrentPage(1);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listFoods({
      page: currentPage,
      pageSize: pageSize,
      ...(debouncedSearch && { q: debouncedSearch }),
    })
      .then((res) => {
        if (cancelled) return;
        console.log("API Response:", res);
        setRows(res.data);
        setMeta(res.meta);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Fetch foods error:", error);
        setRows([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currentPage, pageSize, debouncedSearch]);

  const handleAddFood = () => {
    navigate("/foods/new");
  };
  const handleViewFood = (id) => {
    navigate(listPath.detail(id));
  };
  const handleEditFood = (id) => {
    navigate(listPath.edit(id));
  };

  // if (loading) {
  //   return <p style={{ padding: 32 }}>กำลังโหลด...</p>;
  // }

  return (
    <>
      <Header />

      <main className="main-content">
        <div className="section-zone">
          <h1>รายการอาหาร</h1>
          <p>จัดการข้อมูลอาหารและวัตถุดิบ</p>

          <Button variant="primary" icon={<Plus />} onClick={handleAddFood}>
            เพิ่มอาหาร
          </Button>
        </div>

        <div className="Card">
          <Field label="ค้นหาชื่ออาหาร">
            <Input
              placeholder="พิมพ์ชื่ออาหาร หรือวัตถุดิบ"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Field>
        </div>
        <div className="food-table-wrapper">
          <table className="food-table">
            <thead>
              <tr>
                <th>ชื่ออาหาร</th>
                <th>วัตถุดิบ</th>
                <th>ราคารวมต้นทุน</th>
                <th>จัดการ</th>
              </tr>
            </thead>

            <tbody className={loading && rows.length > 0 ? "is-loading" : ""}>
              {loading && rows.length === 0 ? (
                <tr>
                  <td colSpan="4">กำลังโหลด...</td>
                </tr>
              ) : rows.length > 0 ? (
                rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link to={listPath.detail(r.id)}>{r.name}</Link>
                    </td>
                    <td>{r.ingredientSummary}</td>
                    <td>฿ {Number(r.totalCost).toFixed(2)}</td>
                    <td>
                      <div className="table-actions">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => handleViewFood(r.id)}
                        >
                          ดู
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => handleEditFood(r.id)}
                        >
                          แก้ไข
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">ไม่พบรายการอาหาร</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="table-footer">
            <span className="table-summary">แสดง {meta.total} รายการ</span>

            <div className="form-actions">
              <Button
                type="button"
                disabled={currentPage <= 1}
                variant="secondary"
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                ก่อนหน้า
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={
                  currentPage >= meta.totalPages || meta.totalPages === 0
                }
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                ถัดไป
              </Button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
