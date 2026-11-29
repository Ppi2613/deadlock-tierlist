// ค่าคงที่ทั้งหมดอยู่ที่นี่ที่เดียว
export const CONFIG = {
  SHRINK_K: 15,
  SHRINK_K_ITEM: 15,
  WR_SCALE: 5,
  W_PRESENCE: 0.55,
  W_WR: 0.45, // W_PRESENCE + W_WR ต้อง = 1
  MIN_APPEARANCES: 5,
  PERCENTILE_CUTS: [["S+", 0.05], ["S", 0.15], ["A", 0.35], ["B", 0.6], ["C", 0.85]] as [string, number][],
  FIXED_CUTS: [["S+", 90], ["S", 80], ["A", 70], ["B", 60], ["C", 50]] as [string, number][],
  REFRESH_MINUTES: 5,
  TOP_ITEMS: 5,
  LOW_BUY_ITEM: 5,
};
export type Config = typeof CONFIG;
