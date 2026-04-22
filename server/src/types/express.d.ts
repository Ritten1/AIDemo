/**
 * 扩展 Express Request：auth 中间件写入 userId。
 * 使用全局 namespace Express，与 @types/express 5 兼容。
 */
export {};

declare global {
  namespace Express {
    interface Request {
      /** JWT payload.sub，即 User._id 的字符串形式 */
      userId?: string;
    }
  }
}
