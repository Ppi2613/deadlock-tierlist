import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { heroImage, itemImage, loadAssets, type AssetIndex } from "./assets";

const Ctx = createContext<{ hero: (n: string) => string | undefined; item: (n: string) => string | undefined }>({ hero: () => undefined, item: () => undefined });
export function AssetsProvider({ children }: { children: ReactNode }) {
  const [a, setA] = useState<AssetIndex | null>(null);
  useEffect(() => { loadAssets().then(setA); }, []);
  return <Ctx.Provider value={{ hero: (n) => heroImage(a, n), item: (n) => itemImage(a, n) }}>{children}</Ctx.Provider>;
}
export const useAssets = () => useContext(Ctx);
