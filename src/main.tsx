import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { AssetsProvider } from "./data/useAssets";
createRoot(document.getElementById("root")!).render(<AssetsProvider><App /></AssetsProvider>);
