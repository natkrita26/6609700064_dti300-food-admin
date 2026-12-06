/** ข้อผิดพลาดที่ตั้งใจโยน พร้อมรหัสสถานะและรายชื่อช่องที่ผิด */
class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    if (fields) this.fields = fields;
  }
}

const notFound = (message) => new ApiError(404, message);
const unprocessable = (fields) =>
  new ApiError(422, 'ข้อมูลไม่ครบหรือไม่ถูกต้อง', fields);

module.exports = { ApiError, notFound, unprocessable };
