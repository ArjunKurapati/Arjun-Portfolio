import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installAnalytics } from "./utils/analytics";

installAnalytics();

createRoot(document.getElementById("root")!).render(<App />);
