/**
 * Vite 配置：开发服务器与构建入口。
 * 输入：无（读 vite 默认环境）。
 * 输出：dev 时把浏览器同源请求 /api/* 代理到本机 Node（避免 CORS）。
 * 数据流：浏览器 fetch('/api/...') → Vite → http://127.0.0.1:3000/api/...（Express）。
 */
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // 固定前端端口；若被占用则直接报错，避免静默换端口后你仍打开 5173 却连到别的进程（例如误占端口的 Express）。
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
      },
    },
  },
});
