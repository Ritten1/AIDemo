// 导入dotenv，确保环境变量被加载
import dotenv from "dotenv";

// 加载 .env 文件内容到 process.env
dotenv.config();

// 统一导出所有配置
const port = Number(process.env.PORT) || 3000;

if ((process.env.NODE_ENV || "development") === "development" && port === 5173) {
  // 与 Vite 默认端口冲突：浏览器打开 5173 会误以为在访问前端，实际却是本 API 服务。
  console.error(
    "[server] 开发环境下 PORT 不能为 5173（该端口留给 web/Vite）。请在 server/.env 中改为 PORT=3000 后重启。",
  );
  process.exit(1);
}

/** JWT 签名密钥：生产环境必须配置足够长的随机串 */
const jwtSecret = (process.env.JWT_SECRET ?? "").trim();
/** access token 过期时间，传给 jsonwebtoken，如 7d、15m、3600（秒） */
const jwtExpiresIn = (process.env.JWT_EXPIRES_IN ?? "7d").trim() || "7d";

export const config = {
  // 服务端口
  port,

  // 当前环境：开发/生产
  nodeEnv: process.env.NODE_ENV || "development",

  // OpenAI 相关（后面接入AI用）
  openai: {
    apiKey: process.env.OPENAI_API_KEY || "",
    baseUrl: process.env.OPENAI_BASE_URL || "",
    // 与 .env.example 一致：优先 OPENAI_MODEL；兼容旧变量 AI_MODEL
    model: process.env.OPENAI_MODEL || process.env.AI_MODEL || "gpt-4o-mini",
  },

  /** 未配置时为空字符串，登录接口会提示错误 */
  jwtSecret,
  jwtExpiresIn,
};
