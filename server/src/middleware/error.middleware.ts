import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

import { HttpException } from "../utils/HttpException";

// 全局错误处理中间件
// 注意：它的参数顺序是固定的：(err, req, res, next)
// 第一个参数必须是 err，Express 才会把它识别为错误处理函数
export const errorMiddleware = (
  err: Error, // 系统抛出的错误对象（包含 message 信息）
  req: Request, // 请求对象
  res: Response, // 响应对象
  next: NextFunction, // 下一个中间件（这里用不到）
) => {
  // 1. 控制台打印红色错误（方便我们调试）
  console.error("❌ 服务器报错：", err.message);

  if (err instanceof HttpException) {
    return res.status(err.code).json({
      code: err.code,
      msg: err.message,
    });
  }

  // Mongoose：非法 ObjectId、校验失败
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      code: 400,
      msg: "无效的 id 或字段类型",
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({
      code: 400,
      msg: first?.message ?? "数据校验失败",
    });
  }

  // 2. 返回给前端统一的错误格式
  // 前端永远收到 { code, msg, data? } 结构，好处理
  res.status(500).json({
    code: 500, // 错误码
    msg: "服务器异常，请稍后再试", // 给用户看的提示
    // 开发环境把详细错误给前端，生产环境隐藏（安全）
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
};
