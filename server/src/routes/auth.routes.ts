/**
 * 认证相关路由，挂载在 /api/auth 下。
 */
import { Router } from "express";

import { login, me, register } from "../controllers/auth.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

// 公开：注册、登录
router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));

// 需 JWT：当前用户
router.get("/me", authMiddleware, asyncHandler(me));

export default router;
