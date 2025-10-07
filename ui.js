import { NUMBERS } from "./data/numbers.js";
import { focusOnNumber, resetCamera, stopCurrentSound } from "./util.js";

export function setupUI(scene, camera) {
  const ui = document.createElement("div");
  ui.id = "ui";
  ui.style.position = "absolute";
  ui.style.bottom = "20px";
  ui.style.left = "50%";
  ui.style.transform = "translateX(-50%)";
  ui.style.background = "rgba(255,255,255,0.85)";
  ui.style.borderRadius = "12px";
  ui.style.padding = "10px 20px";
  ui.style.display = "flex";
  ui.style.flexWrap = "wrap";
  ui.style.gap = "5px";
  ui.style.zIndex = "1000";
  ui.style.fontFamily = "Arial, sans-serif";
  ui.style.fontWeight = "bold";
  ui.style.fontSize = "14px";

  NUMBERS.forEach((entry) => {
    const btn = document.createElement("button");
    btn.innerText = entry.number;
    btn.style.cursor = "pointer";
    btn.style.border = "none";
    btn.style.borderRadius = "6px";
    btn.style.padding = "6px 10px";
    btn.style.background = "#4CAF50";
    btn.style.color = "white";
    btn.style.transition = "0.2s";

    btn.onmouseover = () => (btn.style.background = "#45a049");
    btn.onmouseout = () => (btn.style.background = "#4CAF50");

    btn.onclick = () => focusOnNumber(scene, camera, entry.number);

    ui.appendChild(btn);
  });

  // Reset Camera Button
  const resetBtn = document.createElement("button");
  resetBtn.innerText = "Reset Camera";
  resetBtn.style.background = "#f44336";
  resetBtn.style.color = "white";
  resetBtn.style.padding = "6px 10px";
  resetBtn.style.border = "none";
  resetBtn.style.borderRadius = "6px";
  resetBtn.style.marginLeft = "10px";
  resetBtn.style.cursor = "pointer";

  resetBtn.onclick = () => {
    resetCamera(camera);
    stopCurrentSound(scene);
  };

  ui.appendChild(resetBtn);
  document.body.appendChild(ui);
}