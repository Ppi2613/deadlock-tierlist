// กลุ่มชื่อที่ถือว่าเป็นตัวเดียวกัน (ใส่ชื่อแบบไหนก็ได้ ระบบจะ normalize ให้เอง)
// ถ้า console.warn แจ้งว่า map ไม่เจอ ให้เพิ่มกลุ่มใหม่ที่นี่
export const HERO_ALIAS_GROUPS: string[][] = [
  ["The Magnificent Sinclair", "Sinclair"],
  ["The Doorman", "Doorman"],
  ["Mo & Krill", "Mo and Krill", "Mo"],
  ["Grey Talon", "Gray Talon"],
  ["Lady Geist", "Geist"],
];
export const ITEM_ALIAS_GROUPS: string[][] = [
  // ["Item ชื่อในข้อมูลเรา", "Item ชื่อใน API"],
];
