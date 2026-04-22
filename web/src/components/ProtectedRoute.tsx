import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getStoredToken } from "../auth";

/** 无 token 时跳转登录页，保护需登录才可访问的路由 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  if (!getStoredToken()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
