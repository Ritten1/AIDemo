/**
 * Node 入口：挂载 JSON、日志、/api 路由、全局错误处理；
 * 启动前连接 MongoDB（若配置了 MONGODB_URI），再监听端口。
 */
import { config } from "./config";
import { connectMongo } from "./db/connect";
import express from "express";

import apiRouter from "./routes";
import { loggerMiddleware } from "./middleware/logger.middleware";
import { errorMiddleware } from "./middleware/error.middleware";

const app = express();

app.use(express.json({ limit: "512kb" }));

app.use(loggerMiddleware);

app.use("/api", apiRouter);

app.use(errorMiddleware);

async function bootstrap(): Promise<void> {
  await connectMongo();

  if (!config.jwtSecret) {
    console.warn("[server] 未配置 JWT_SECRET，登录接口 POST /api/auth/login 将无法签发 Token");
  }

  app.listen(config.port, () => {
    console.log(`[server] listening on http://localhost:${config.port}`);
  });
}

bootstrap().catch((err) => {
  console.error("[server] 启动失败", err);
  process.exit(1);
});
