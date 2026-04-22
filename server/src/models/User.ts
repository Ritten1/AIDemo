/**
 * 用户模型：邮箱唯一；密码仅存 bcrypt 哈希（passwordHash），
 * select: false 表示普通 find 默认不返回该字段，登录时需 .select("+passwordHash")。
 */
import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  { timestamps: true },
);

// 热重载场景下避免重复注册模型
export const User = mongoose.models.User ?? mongoose.model("User", userSchema);
