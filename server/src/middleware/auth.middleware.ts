import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { config } from "../config";
import { HttpException } from "../utils/HttpException";

/**
 * JWT 鉴权中间件：
 * 1. 读取 Authorization: Bearer <token>
 * 2. jwt.verify 校验签名与过期时间
 * 3. 将用户 id 写入 req.userId，供后续 handler 使用
 */
export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  if (!config.jwtSecret) {
    return next(new HttpException(500, "服务器未配置 JWT_SECRET"));
  }

  const raw = req.headers.authorization;
  console.log("raw", raw);
  if (!raw?.startsWith("Bearer ")) {
    return next(new HttpException(401, "未登录或 Token 格式应为 Bearer"));
  }

  const token = raw.slice("Bearer ".length).trim();
  if (!token) {
    return next(new HttpException(401, "未登录"));
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as { sub?: string };
    if (!payload.sub) {
      return next(new HttpException(401, "Token 无效"));
    }
    req.userId = payload.sub;
    next();
  } catch {
    // 过期、篡改、算法不匹配等统一对外文案，避免泄露细节
    next(new HttpException(401, "Token 无效或已过期"));
  }
}
