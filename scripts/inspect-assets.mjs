// รัน: node scripts/inspect-assets.mjs  -> ดู field จริงของ API ก่อนแก้ mapping ใน src/data/assets.ts
const base = "https://assets.deadlock-api.com";
for (const path of ["/v2/heroes", "/v2/items"]) {
  const r = await fetch(base + path);
  const j = await r.json();
  const rows = Array.isArray(j) ? j : [];
  console.log(`\n== ${path}  HTTP ${r.status}  array=${Array.isArray(j)}  count=${rows.length}`);
  console.log("keys:", Object.keys(rows[0] ?? j));
  console.log("sample:", JSON.stringify(rows[0] ?? j, null, 1).slice(0, 1500));
  if (path === "/v2/heroes") console.log("hero names:", rows.map((h) => h.name).join(", "));
  else console.log("with image / image_webp:", rows.filter((i) => i.image).length, rows.filter((i) => i.image_webp).length);
}
