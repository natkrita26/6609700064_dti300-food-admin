const app = require('./app');

const PORT = Number(process.env.PORT || 3001);
const DELAY_MS = Number(process.env.DELAY_MS || 0);

app.listen(PORT, () => {
  console.log(`Mock API พร้อมใช้งานที่ http://localhost:${PORT}/api`);
  if (DELAY_MS) console.log(`หน่วงทุกคำขอ ${DELAY_MS} ms`);
});
