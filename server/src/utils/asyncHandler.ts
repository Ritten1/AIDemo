import type { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * 包装 async 路由：reject 与 throw 都会进入 Express 的 next(err)，
 * 从而被 error.middleware 统一处理（含 HttpException）。
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    void Promise.resolve(fn(req, res, next)).catch(next);
  };
}
