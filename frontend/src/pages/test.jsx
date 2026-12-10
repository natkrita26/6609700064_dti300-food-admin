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
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Trash, Plus, ChevronRight, ChevronDown } from "lucide-react";
import { createFood, getFood, updateFood } from "../api/client.js";

import Field from "../components/Base/Field";
import Input from "../components/Base/Input";
import TextArea from "../components/Base/TextArea";
import Header from "../components/Layout/header";
import Choice from "../components/Base/Choice";
import Button from "../components/Base/Button.jsx";
import IngredientPickerModal from "../components/IngredientPickerModal.jsx";

import "../styles/Page/FoodFormPage.css";

// แปลงวัตถุดิบจาก GET /api/foods/:id ให้เป็นรูปแบบเดียวกับแถวในฟอร์ม
const mapIngredientRow = (row) => ({
  ...row,
  id: row.id ?? row.ingredientId,
  quantity: String(row.quantity ?? ""),
  costPerUnit: row.costPerUnit ?? row.unitCost ?? null,
  note: row.note ?? "",
  noteOpen: false,
});

export default function FoodFormPage({ mode }) {
  const { id } = useParams();
  const isEdit = mode === "edit";

  const [foodName, setFoodName] = useState("");
  const [desc, setDesc] = useState("");
  const [rows, setRows] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  const [isIngredientModalOpen, setIngredientModalOpen] = useState(false);
  const [touchedFields, setTouchedFields] = useState({});
  const [apiFields, setApiFields] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [saving, setSaving] = useState(false) 
  const navigate = useNavigate()

  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // โหมดแก้ไข: ยิง GET /api/foods/:id มาเติมค่าตั้งต้น
  useEffect(() => {
    if (!isEdit) return;

    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    getFood(id)
      .then((res) => {
        if (cancelled) return;
        const food = res?.data ?? res;
        setFoodName(food.name ?? "");
        setDesc(food.description ?? "");
        setRows((food.ingredients ?? []).map(mapIngredientRow));
        setSelectedIds([]);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Fetch food error:", error);
        setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isEdit, id, reloadKey]);

  const list_path = {
    list: "/",
    detail: (id) => `/foods/${id}`,
  }
  const handleCloseIngredientModal = () => {
    setIngredientModalOpen(false);
  };
  const handleOpenIngredientModal = () => {
    setIngredientModalOpen(true);
  };
  const handleSelectAll = (e) => {
    setSelectedIds(e.target.checked ? rows.map((r) => r.id) : []);
  };

  const selectCount = selectedIds.length;
  const isAllSelected = rows.length > 0 && selectCount === rows.length;
  const isIndeterminate = selectCount > 0 && !isAllSelected;

  const getQuantityNumber = (row) => {
    const quantity = Number(row.quantity);
    return Number.isFinite(quantity) && quantity > 0 ? quantity : null;
  };

   const getQuantityError = (row) => {
    if (String(row.quantity).trim() === "") return "กรุณากรอกปริมาณ";
    if (getQuantityNumber(row) === null) return "ปริมาณต้องมากกว่า 0";
    return "";
  };

const getLineTotal = (row) => {
    const quantity = getQuantityNumber(row);
    if (quantity === null || row.costPerUnit == null) return null;
    return quantity * Number(row.costPerUnit);
  };


const totalCost = rows.reduce((sum, row) => sum + (getLineTotal(row) ?? 0), 0);

  const nameError = foodName.trim() ? "" : "กรุณากรอกชื่ออาหาร";
  const tableError =
    rows.length === 0 ? "กรุณาเพิ่มวัตถุดิบอย่างน้อย 1 รายการ" : "";
  const hasQuantityError = rows.some((row) => getQuantityError(row));

  const problems = [
    nameError && "ชื่ออาหาร",
    tableError && "วัตถุดิบ",
    hasQuantityError && "ปริมาณ",
  ].filter(Boolean);

  const shouldShowError = (field) => isSubmitted || touchedFields[field];

  const nameMessage =
    (shouldShowError("name") && nameError) || apiFields.name || "";

  const tableMessage =
    (isSubmitted && tableError) || apiFields.ingredients || "";

  const getQuantityMessage = (row, index) =>
    (shouldShowError(`quantity-${row.id}`) && getQuantityError(row)) ||
    apiFields[`ingredients.${index}.quantity`] ||
    "";

  const summaryMessage =
    isSubmitted && problems.length > 0
      ? `กรุณากรอกข้อมูลที่จำเป็นให้ครบ: ${problems.join(", ")}`
      : submitError;

    const handleSelectRow = (id, checked) => {
    setSelectedIds((prev) =>
      checked
        ? prev.includes(id)
          ? prev
          : [...prev, id]
        : prev.filter((x) => x !== id),
    );
  };

    const updateRow = (id, changes) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...changes } : row)),
    );
  };

  const handleDeleteRow = (id) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const handleDeleteSelected = () => {
    setRows((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
    setSelectedIds([]);
  };

  const handleCancel = () => {
    navigate(list_path.list);
  };

  const handleTouch = (field) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

   const handleAddIngredients = (pickedIngredients) => {
    setRows((prev) => {
      const addedId = prev.map((row) => row.id);
      const newRows = pickedIngredients
        .filter((item) => !addedId.includes(item.id))
        .map((item) => ({ ...item, quantity: "", note: "", noteOpen: false }));

      return [...prev, ...newRows];
    });
  };


  const Payload = () => ({
    name:foodName.trim(),
    description: desc.trim(),
    ingredients: rows.map((r) => ({
      ingredientId: r.id,
      quantity: Number(r.quantity),
      note: r.note.trim(),
    }))
  })

  const handleSubmit = () => {
    if (saving) return;

    setSubmitError("")
    setIsSubmitted(true);
    setApiFields({});

    if (problems.length > 0) return;

    setSaving(true);

    const request = isEdit
      ? updateFood(id, Payload()) // PUT /foods/:id
      : createFood(Payload()); // POST /foods

    request
      .then((res) => {
        const saved = res?.data ?? res;
        // แก้ไข: กลับไปหน้ารายละเอียดของ id เดิม / เพิ่ม: ไปหน้ารายละเอียดของ id ใหม่
        navigate(list_path.detail(isEdit ? id : saved.id));
      })
      .catch((error) => {
        console.error(isEdit ? "Update food error" : "Create food error", error);
        if (error?.fields) {
          setApiFields(error.fields);
          setSubmitError("ข้อมูลไม่ถูกต้อง");
        } else {
          setSubmitError("บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
        }
      })
      .finally(() => setSaving(false));
  };


  if (isEdit && (loading || loadError)) {
    return (
      <>
        <Header />

        <main className="main-content form-page">
          <div className="page-heading">
            <Link to={list_path.list} className="breadcrumb">
              ← กลับไปรายการอาหาร
            </Link>

            <h1>แก้ไขอาหาร</h1>
          </div>

          {loadError ? (
            <div className="error-summary" role="alert">
              โหลดข้อมูลอาหารไม่สำเร็จ{" "}
              <Button
                variant="outline"
                onClick={() => setReloadKey((prev) => prev + 1)}
              >
                ลองใหม่
              </Button>
            </div>
          ) : (
            <section className="card">
              <p>กำลังโหลด...</p>
            </section>
          )}
        </main>
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="main-content form-page">
        <div className="page-heading">
          <Link to={list_path.list} className="breadcrumb">
            ← กลับไปรายการอาหาร
          </Link>

          <h1>{isEdit ? "แก้ไขอาหาร" : "เพิ่มอาหาร"}</h1>

          <p>กรอกชื่ออาหารและวัตถุดิบ ช่องที่มี * จำเป็นต้องกรอก</p>
        </div>

        {summaryMessage && (
          <div className="error-summary" role="alert">
            {summaryMessage}
          </div>
        )}

        <section className="card food-info-card">
          <h2>ข้อมูลอาหาร</h2>

          <div onBlur={() => handleTouch("name")}>
            <Field label="ชื่ออาหาร" required={true}>
              <Input
                placeholder="เช่น ข้าวผัดกะเพราไก่"
                value={foodName}
                error={Boolean(nameMessage)}
                onChange={(e) => setFoodName(e.target.value)}
              />
            </Field>
            {nameMessage && <small>{nameMessage}</small>}
          </div>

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

          <div className={tableMessage ? "table-wrapper table-error" : "table-wrapper"}>
            <table className="ingredient-table">
              <thead>
                <tr>
                  <th>
                    <Choice
                      variant="ghost"
                      checked={isAllSelected}
                      indeterminate={isIndeterminate}
                      onChange={handleSelectAll}
                    />
                  </th>

                  <th>ชื่อวัตถุดิบ</th>

                  <th>ปริมาณ</th>

                  <th>ต้นทุน/หน่วย (บาท)</th>

                  <th>รวม (บาท)</th>

                  <th></th>
                </tr>
              </thead>

              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-state">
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
                  rows.map((row, index) => {
                    const checked = selectedIds.includes(row.id);
                    const quantityMessage = getQuantityMessage(row, index);
                    const lineTotal = getLineTotal(row);

                    return (
                      <tr key={row.id} className={checked ? "selected-row" : ""}>
                        <td>
                          <Choice
                            variant="ghost"
                            checked={checked}
                            onChange={(e) =>
                              handleSelectRow(row.id, e.target.checked)
                            }
                          />
                        </td>

                        <td>
                          <p>{row.name}</p>

                          <Button
                            variant="link"
                            icon={
                              row.noteOpen ? (
                                <ChevronDown size={14} />
                              ) : (
                                <ChevronRight size={14} />
                              )
                            }
                            onClick={() =>
                              updateRow(row.id, { noteOpen: !row.noteOpen })
                            }
                          >
                            {row.noteOpen
                              ? "ซ่อนคำอธิบาย"
                              : row.note.trim()
                                ? "แก้คำอธิบาย"
                                : "เพิ่มคำอธิบาย"}
                          </Button>

                          {row.noteOpen && (
                            <TextArea
                              rows={2}
                              placeholder="คำอธิบายเพิ่มเติม"
                              value={row.note}
                              onChange={(e) =>
                                updateRow(row.id, { note: e.target.value })
                              }
                            />
                          )}
                        </td>

                        <td onBlur={() => handleTouch(`quantity-${row.id}`)}>
                          <Input
                            type="number"
                            value={row.quantity}
                            error={Boolean(quantityMessage)}
                            onChange={(e) =>
                              updateRow(row.id, { quantity: e.target.value })
                            }
                          />
                          {quantityMessage && <small>{quantityMessage}</small>}
                        </td>

                        <td>฿ {Number(row.costPerUnit).toFixed(2)}</td>

                        <td className={lineTotal === null ? "dash" : ""}>
                          {lineTotal === null
                            ? "–"
                            : `฿ ${lineTotal.toFixed(2)}`}
                        </td>

                        <td>
                          <Button
                            variant="delete"
                            icon={<Trash size={18} />}
                            onClick={() => handleDeleteRow(row.id)}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

              {rows.length > 0 && (
                <tfoot>
                  <tr>
                    <td colSpan={4}>ราคารวมต้นทุน</td>
                    <td>฿ {totalCost.toFixed(2)}</td>
                    <td></td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>

          {tableMessage && <small>{tableMessage}</small>}

          <div className="ingredient-actions">
            <Button
              variant="outline"
              icon={<Plus size={18} />}
              onClick={handleOpenIngredientModal}
            >
              เพิ่มวัตถุดิบ
            </Button>

            <Button
              variant="danger-outline"
              disabled={selectCount === 0}
              onClick={handleDeleteSelected}
            >
              ลบที่เลือก ({selectCount})
            </Button>
          </div>
        </section>

        <div className="form-actions">
          <Button variant="outline" onClick={handleCancel}>
            ยกเลิก
          </Button>

          <Button variant="primary" disabled={saving} onClick={handleSubmit}>
            {saving ? "กำลังบันทึก..." : "บันทึกอาหาร"}
          </Button>
        </div>
      </main>

      <IngredientPickerModal
        open={isIngredientModalOpen}
        onClose={handleCloseIngredientModal}
        onConfirm={handleAddIngredients}
        addedId={rows.map((row) => row.id)}
      />
    </>
  );
}