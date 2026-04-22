/**
 * 前端入口：挂载 React 根组件到 #root，并提供 BrowserRouter。
 * 输入：无。
 * 输出：渲染 App（内为路由与各页 fetch）。
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

const el = document.getElementById("root");
if (!el) {
  throw new Error('找不到挂载节点：请确认 index.html 中存在 <div id="root"></div>');
}

createRoot(el).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
