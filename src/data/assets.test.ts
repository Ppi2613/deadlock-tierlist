import { afterEach, describe, expect, it, vi } from "vitest";
import { buildIndex, heroImage, itemImage, normalizeName, pickHeroImage, pickItemImage } from "./assets";

const heroes = [
  { name: "Mo & Krill", class_name: "hero_digger", images: { icon_hero_card_webp: "mo.webp" } },
  { name: "Doorman", class_name: "hero_doorman", images: { icon_hero_card: "door.png" } },
  { name: "Sinclair", class_name: "hero_magician", images: { selection_image: "sin.png" } },
  { name: "Seven", class_name: "hero_gigawatt", images: {} }, // ไม่มีรูป
];
const assets = { heroes: buildIndex(heroes, pickHeroImage), items: buildIndex([{ name: "Extra Charge", class_name: "upgrade_x", image_webp: "x.webp", image: "x.png" }, { name: "Leech", image: "l.png" }], pickItemImage) };
afterEach(() => vi.restoreAllMocks());

describe("normalizeName", () => {
  it("lowercases, maps &, strips 'the' and punctuation", () => {
    expect(normalizeName("Mo & Krill")).toBe(normalizeName("Mo and Krill"));
    expect(normalizeName("The Doorman")).toBe("doorman");
    expect(normalizeName("  Lady  Geist! ")).toBe("ladygeist");
  });
});
describe("pickers", () => {
  it("prefers webp, falls back to png", () => {
    expect(pickItemImage({ image_webp: "a.webp", image: "a.png" })).toBe("a.webp");
    expect(pickItemImage({ image: "a.png" })).toBe("a.png");
    expect(pickHeroImage({ images: {} })).toBeUndefined();
  });
});
describe("alias mapping", () => {
  it("matches name variants", () => {
    expect(heroImage(assets, "Mo and Krill")).toBe("mo.webp");
    expect(heroImage(assets, "The Doorman")).toBe("door.png");
    expect(heroImage(assets, "The Magnificent Sinclair")).toBe("sin.png"); // ผ่าน alias
    expect(heroImage(assets, "hero_digger")).toBe("mo.webp");              // ผ่าน class_name
    expect(itemImage(assets, "extra charge")).toBe("x.webp");
  });
  it("returns undefined (fallback) and warns when not found", () => {
    const w = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(heroImage(assets, "Nobody Here")).toBeUndefined();
    expect(heroImage(assets, "Seven")).toBeUndefined(); // มี hero แต่ไม่มีรูป
    expect(heroImage(null, "Seven")).toBeUndefined();   // ยังโหลด asset ไม่เสร็จ
    expect(w).toHaveBeenCalled();
  });
});
