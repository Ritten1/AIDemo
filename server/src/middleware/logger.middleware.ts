// 从 express 中导入 3 个 TS 类型
// Request = 请求对象（前端传过来的东西）
// Response = 响应对象（我们返回给前端的东西）
// NextFunction = 放行函数，调用后才会走到下一个中间件/接口
import { Request, Response, NextFunction } from "express";

// 导出一个日志中间件函数
// 这是 Express 中间件的固定写法：(req, res, next) => {}
export const loggerMiddleware = (
  req: Request, // 前端发来的所有信息都在这里：路径、方法、参数、IP
  res: Response, // 我们要返回给前端的数据都在这里
  next: NextFunction, // 必须调用 next()，否则请求会卡住
) => {
  // 1. 从请求里拿出我们需要打印的信息
  const { method, path, ip } = req;

  // 2. 记录请求开始的时间（用于计算耗时）
  const startTime = Date.now();

  // 3. 控制台打印：【时间】请求方法 请求路径 来自哪个IP
  console.log(`[${new Date().toISOString()}] ${method} ${path} | ${ip}`);

  // 4. 监听响应结束事件
  // 当接口处理完、数据返回给前端后，会触发 'finish'
  res.on("finish", () => {
    // 计算耗时
    const costTime = Date.now() - startTime;
    // 打印耗时 + 状态码
    console.log(`[${method} ${path}] 耗时：${costTime}ms | 状态码：${res.statusCode}`);
  });

  // 5. 放行！让请求继续走到真正的接口
  // 如果不写 next()，接口会一直转圈加载
  next();
};
