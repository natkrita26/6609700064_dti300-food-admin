import { useEffect, useMemo, useState } from "react";
import { listIngredients, listIngredientCategories } from "../api/client.js";
/**
 * หน้า 3 — Modal เลือกวัตถุดิบ  (30 คะแนน)
 * เปิดทับอยู่บนหน้าฟอร์ม ไม่มีเส้นทางของตัวเอง
 *
 * TODO ที่ต้องทำให้ครบตามดีไซน์
 *  - ฉากหลังทึบ และ dialog กว้าง 760px
 *  - chip หมวดหมู่แบบเลือกได้หลายอัน
 *  - ช่องค้นหาปิดไว้จนกว่าจะติ๊กหมวดหมู่อย่างน้อย 1 อัน
 *  - ห้ามยิง GET /api/ingredients ก่อนติ๊กหมวดหมู่
 *  - ตารางผลลัพธ์ เลือกได้หลายรายการ พร้อมตัวนับท้าย modal
 *  - ปุ่มเพิ่มวัตถุดิบที่เลือก ปิดไว้เมื่อยังไม่ติ๊ก
 *  - ส่งรายการที่เลือกกลับไปเป็นแถวในตารางของหน้าฟอร์ม
 */

import { X, Trash } from "lucide-react";

import Button from "./Base/Button.jsx";
import Choice from "./Base/Choice.jsx";
import Field from "./Base/Field.jsx";
import Input from "./Base/Input.jsx";

import "../styles/layout/IngredientPickerModal.css";



const getUnitCost = (ingredient) =>
  ingredient.costPerUnit ?? null;


const getCategoryValue = (ingredient) => {
  const res =
    ingredient.categoryId ?? null
  return res;
};



export default function IngredientPickerModal({open,onClose,onConfirm,addedId = [],}) {
  const [categories, setCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState(false);
  const [categoriesReloadKey, setCategoriesReloadKey] = useState(0);

  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebounceSearch] = useState("");
  const [selectedIngredients, setSelectedIngredients] = useState([]);

  const DEBOUNCE_MS = 300;

  const hasCategory = selectedCategories.length > 0;

  const addedIdSet = useMemo(
    () => new Set(addedId.map(String)),
    [addedId],
  );

  useEffect(() => {
    if (!open) return;
    setSelectedCategories([]);
    setSelectedIngredients([]);
    setSearch("");
    setDebounceSearch("");
    setIngredients([]);
    setError(false);
  }, [open]);


  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounceSearch(search.trim());
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setCategoriesError(false);

    listIngredientCategories()
      .then((res) => {
        if (cancelled) return;
        setCategories(res.data || []);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Fetch categories error:", error);
        setCategoriesError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [open, categoriesReloadKey]);

  
  useEffect(() => {
    if (!open || !hasCategory) {
      setIngredients([]);
      setLoading(false);
      setError(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(false);

    listIngredients({
      categoryId: selectedCategories,
      ...(debouncedSearch && { search: debouncedSearch }),
    })
      .then((res) => {
        if (cancelled) return;
        setIngredients(res.data || []);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Fetch ingredients error:", error);
        setIngredients([]);
        setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, hasCategory, selectedCategories, debouncedSearch, reloadKey]);

  // filter หมวดหมู่และค้นหา
  const rows = useMemo(() => {
    if (!hasCategory) return [];

    const categoryKeys = new Set();
    categories
      .filter((c) =>
        selectedCategories.some((id) => String(id) === String(c.id)),
      )
      .forEach((c) => {
        categoryKeys.add(String(c.id));
        if (c.name != null) categoryKeys.add(String(c.name));
      });

    const keyword = search.trim().toLowerCase();

    return ingredients.filter((ingredient) => {
      const categoryValue = getCategoryValue(ingredient);
      const inCategory =
        categoryValue === null || categoryKeys.has(String(categoryValue));
      const matchSearch =
        !keyword ||
        String(ingredient.name ?? "")
          .toLowerCase()
          .includes(keyword);

      return inCategory && matchSearch;
    });
  }, [ingredients, categories, selectedCategories, search, hasCategory]);

  // ไม่รวมรายการที่เพิ่มแล้ว
  const selectableRows = useMemo(
    () => rows.filter((r) => !addedIdSet.has(String(r.id))),
    [rows, addedIdSet],
  );

  const isSelected = (ingredient) =>
    selectedIngredients.some((item) => item.id === ingredient.id);

  const isAllSelected =
    selectableRows.length > 0 && selectableRows.every(isSelected);

  const isIndeterminate = selectableRows.some(isSelected) && !isAllSelected;

  const handleCategoryChange = (categoryId, checked) => {
    setSelectedCategories((prev) =>
      checked
        ? prev.includes(categoryId)
          ? prev
          : [...prev, categoryId]
        : prev.filter((id) => id !== categoryId),
    );
  };

  const handleIngredientChange = (ingredient, checked) => {
    if (addedIdSet.has(String(ingredient.id))) return;

    setSelectedIngredients((prev) =>
      checked
        ? prev.some((item) => item.id === ingredient.id)
          ? prev
          : [...prev, ingredient]
        : prev.filter((item) => item.id !== ingredient.id),
    );
  };

  const handleSelectAll = (e) => {
    const checked = e.target.checked;

    setSelectedIngredients((prev) =>
      checked
        ? [
            ...prev,
            ...selectableRows.filter((r) => !prev.some((p) => p.id === r.id)),
          ]
        : prev.filter((p) => !selectableRows.some((r) => r.id === p.id)),
    );
  };

  const handleConfirm = () => {
    const toAdd = selectedIngredients.filter(
      (item) => !addedIdSet.has(String(item.id)),
    );
    if (toAdd.length === 0) return;

    onConfirm(toAdd);
    onClose();
  };

  if (!open) return null;
    return (
    <div className="modal-overlay">
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ingredient-picker-title"
      >
        <div className="modal-header">
          <div className="modal-heading">
            <h2 id="ingredient-picker-title">เลือกวัตถุดิบ</h2>
            <p>เลือกหมวดหมู่ก่อน แล้วค้นหาและเลือกวัตถุดิบที่ต้องการ</p>
          </div>

          <button
            type="button"
            className="modal-close"
            aria-label="ปิด"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div
            className="modal-field"
            role="group"
            aria-labelledby="ingredient-picker-category-label"
          >
            <span id="ingredient-picker-category-label" className="modal-label">
              หมวดหมู่ <span aria-hidden="true">*</span>
              <small>(เลือกได้มากกว่า 1 หมวด)</small>
            </span>

            <div className="category-list">
              {categories.map((category) => (
                <Choice
                  variant="choice"
                  key={category.id}
                  label={category.name}
                  value={category.id}
                  checked={selectedCategories.includes(category.id)}
                  onChange={(e) =>
                    handleCategoryChange(category.id, e.target.checked)
                  }
                />
              ))}

              {categoriesError && (
                <span className="modal-inline-message">
                  โหลดหมวดหมู่ไม่สำเร็จ
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setCategoriesReloadKey((k) => k + 1)}
                  >
                    ลองใหม่
                  </Button>
                </span>
              )}
            </div>
          </div>

          <Field label="ค้นหาวัตถุดิบ">
            <Input
              placeholder={
                hasCategory
                  ? "ค้นหาวัตถุดิบในหมวดที่เลือก"
                  : "เลือกหมวดหมู่ก่อนจึงจะค้นหาได้"
              }
              value={search}
              disabled={!hasCategory}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Field>

          <div className="ingredient-table-wrapper">
            <table className="modal-ingredient-table">
              <thead>
                <tr>
                  <th className="checkbox-cell">
                    <Choice
                      variant="ghost"
                      label=""
                      checked={isAllSelected}
                      indeterminate={isIndeterminate}
                      disabled={selectableRows.length === 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>ชื่อวัตถุดิบ</th>
                  <th className="cost-cell">ต้นทุน</th>
                </tr>
              </thead>

              <tbody className={loading && rows.length > 0 ? "is-loading" : ""}>
                {!hasCategory ? (
                  <tr>
                    <td colSpan="3" className="modal-empty-cell">
                      <div className="modal-empty">
                        <Trash size={40} strokeWidth={1.7} />
                        <strong>เลือกหมวดหมู่ก่อน</strong>
                        <p>เลือกหมวดหมู่ด้านบนเพื่อดูรายการวัตถุดิบ</p>
                      </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="3" className="table-message">
                      โหลดรายการวัตถุดิบไม่สำเร็จ
                      <br />
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setReloadKey((k) => k + 1)}
                      >
                        ลองใหม่
                      </Button>
                    </td>
                  </tr>
                ) : loading && rows.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="table-message">
                      กำลังโหลดข้อมูล...
                    </td>
                  </tr>
                ) : rows.length > 0 ? (
                  rows.map((r) => {
                    const added = addedIdSet.has(String(r.id));
                    const checked = added || isSelected(r);
                    const unitCost = getUnitCost(r);

                    return (
                      <tr
                        key={r.id}
                        className={checked ? "selected-row" : ""}
                        onClick={(e) => handleRowClick(r, e)}
                      >
                        <td className="checkbox-cell">
                          <Choice
                            variant="ghost"
                            label=""
                            value={r.id}
                            checked={checked}
                            disabled={added}
                            onChange={(e) =>
                              handleIngredientChange(r, e.target.checked)
                            }
                          />
                        </td>
                        <td className="ingredient-name">
                          {r.name}
                          {added && (
                            <span className="added-badge">เพิ่มแล้ว</span>
                          )}
                        </td>
                        <td className="cost-cell">
                          {unitCost != null
                            ? `฿${Number(unitCost).toFixed(2)} / ${r.unit || "-"}`
                            : "-"}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="3" className="table-message">
                      ไม่พบผลลัพธ์
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="modal-footer">
          <span className="selected-count" aria-live="polite">
            เลือกแล้ว {selectedIngredients.length} รายการ
          </span>

          <div className="modal-actions">
            <Button type="button" variant="secondary" onClick={onClose}>
              ยกเลิก
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={selectedIngredients.length === 0}
              onClick={handleConfirm}
            >
              เพิ่มวัตถุดิบที่เลือก
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
