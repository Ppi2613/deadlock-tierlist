import { useEffect, useState } from "react";
/** แสดง src จริง; ถ้าไม่มีหรือโหลดไม่ได้ ใช้ fallback (รูปตัวอักษรย่อบนพื้นสี) */
export default function SmartImg({ src, fallback, alt, w, h, className }: { src?: string; fallback: string; alt: string; w: number; h: number; className?: string }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  return <img src={!src || bad ? fallback : src} alt={alt} width={w} height={h} loading="lazy" onError={() => setBad(true)} className={className} style={{ width: w, height: h }} />;
}
