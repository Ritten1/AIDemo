/**
 * MongoDB 连接（Mongoose）。
 * - 配置了 MONGODB_URI 时连接，并置 mongoReady = true。
 * - 未配置时仅打日志：聊天等不依赖库的接口仍可用；/api/auth 会返回 503。
 */
import mongoose from "mongoose";

let mongoReady = false;

export function isMongoReady(): boolean {
  return mongoReady;
}

export async function connectMongo(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.warn("[server] 未设置 MONGODB_URI，注册/登录等需要数据库的接口将返回 503");
    return;
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  mongoReady = true;
  console.log("[server] MongoDB 已连接");
}
