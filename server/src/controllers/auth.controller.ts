/**
 * 认证：注册、登录、当前用户信息。
 * 密码仅存 bcrypt 哈希；JWT 只放用户 id（sub），不放密码。
 */
import type { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import mongoose from "mongoose";

import { config } from "../config";
import { isMongoReady } from "../db/connect";
import { User } from "../models/User";
import { HttpException } from "../utils/HttpException";

/** 数据库未连接时统一提示 */
function requireMongo(): void {
  if (!isMongoReady()) {
    throw new HttpException(503, "数据库未配置或未连接，请设置 MONGODB_URI 后重启服务");
  }
}

/**
 * POST /api/auth/register
 * body: { email: string, password: string }
 */
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    requireMongo();

    const emailRaw = req.body?.email;
    const passwordRaw = req.body?.password;
    const email = typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
    const password = typeof passwordRaw === "string" ? passwordRaw : "";

    if (!email) {
      throw new HttpException(400, "请提供邮箱 email");
    }
    if (password.length < 8) {
      throw new HttpException(400, "密码长度至少 8 位");
    }

    // 盐轮数越大越慢越安全，10～12 为常用折中
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ email, passwordHash });

    res.status(201).json({ code: 200, msg: "注册成功" });
  } catch (err) {
    // 邮箱 unique 冲突 → Mongo duplicate key error
    if (err instanceof mongoose.mongo.MongoServerError && err.code === 11000) {
      return next(new HttpException(409, "该邮箱已被注册"));
    }
    next(err);
  }
}

/**
 * POST /api/auth/login
 * body: { email: string, password: string }
 * 成功返回 { code, data: { token, user } }
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  requireMongo();

  if (!config.jwtSecret) {
    throw new HttpException(500, "服务器未配置 JWT_SECRET，无法签发 Token");
  }

  const emailRaw = req.body?.email;
  const passwordRaw = req.body?.password;
  const email = typeof emailRaw === "string" ? emailRaw.trim().toLowerCase() : "";
  const password = typeof passwordRaw === "string" ? passwordRaw : "";

  if (!email || !password) {
    throw new HttpException(400, "请提供 email 与 password");
  }

  // 必须 .select("+passwordHash")，否则 Schema 上 select:false 导致取不到哈希
  const user = await User.findOne({ email }).select("+passwordHash");

  // 用户不存在与密码错误返回相同文案，降低邮箱枚举风险
  const authFailed = new HttpException(401, "邮箱或密码错误");
  if (!user) {
    return next(authFailed);
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return next(authFailed);
  }

  // SignOptions.expiresIn 在类型上与 ms 的 StringValue 对齐，这里用断言兼容 .env 中的字符串
  const signOptions = { expiresIn: config.jwtExpiresIn } as SignOptions;
  const token = jwt.sign({ sub: user._id.toString() }, config.jwtSecret as Secret, signOptions);

  res.json({
    code: 200,
    data: {
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
      },
    },
  });
}

/**
 * GET /api/auth/me
 * 需 Header: Authorization: Bearer <token>
 */
export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  requireMongo();

  const uid = req.userId;
  if (!uid) {
    return next(new HttpException(401, "未登录"));
  }

  const user = await User.findById(uid).lean();
  if (!user) {
    return next(new HttpException(404, "用户不存在或 Token 已失效"));
  }

  res.json({
    code: 200,
    data: {
      id: String(user._id),
      email: user.email,
      createdAt: user.createdAt,
    },
  });
}
