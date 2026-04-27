import { createRoot } from "react-dom/client";
import App from "./App";
import { setBaseUrl } from "./lib/api";
import "./index.css";

setBaseUrl(import.meta.env.VITE_API_URL ?? null);

createRoot(document.getElementById("root")).render(<App />);
