import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

// Width of a classic scroll bar (desktop browsers; 0 where scroll bars overlay content, as on phones).
// The floating + button uses it to line up with the cards instead of the scroll bar's edge.
const probe = document.createElement("div");
probe.style.cssText = "position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll";
document.body.appendChild(probe);
document.documentElement.style.setProperty("--scrollbar-w", `${probe.offsetWidth - probe.clientWidth}px`);
probe.remove();

// No <StrictMode>: its double-run effects would push/pop the history entries
// that let the phone's Back gesture close sheets.
createRoot(document.getElementById("root")!).render(<App />);
