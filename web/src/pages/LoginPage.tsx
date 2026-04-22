/**
 * 登录 / 注册：切换模式；注册 POST /api/auth/register，登录 POST /api/auth/login。
 */
import type { ChangeEvent, FormEvent } from "react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AUTH_TOKEN_KEY, getStoredToken } from "../auth";

type AuthMode = "login" | "register";

type JsonBody = {
  code?: number;
  msg?: string;
  message?: string;
  data?: { token?: string };
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (getStoredToken()) {
    return <Navigate to="/" replace />;
  }

  async function doLogin() {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const body = (await res.json().catch(() => ({}))) as JsonBody;
    if (!res.ok) {
      const msg = body?.msg ?? body?.message ?? res.statusText ?? "请求失败";
      throw new Error(`HTTP ${res.status}：${msg}`);
    }
    if (body?.code !== 200 || !body?.data?.token) {
      throw new Error("登录响应异常");
    }
    localStorage.setItem(AUTH_TOKEN_KEY, body.data.token);
    navigate("/");
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const body = (await res.json().catch(() => ({}))) as JsonBody;
        if (!res.ok) {
          const msg = body?.msg ?? body?.message ?? res.statusText ?? "请求失败";
          throw new Error(`HTTP ${res.status}：${msg}`);
        }
        if (body?.code !== 200) {
          throw new Error(body?.msg ?? "注册失败");
        }
      }
      await doLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === "register";
  const canSubmit =
    !loading &&
    Boolean(email.trim()) &&
    Boolean(password) &&
    (!isRegister || password.length >= 8);

  return (
    <main className="glass-card login-card">
      <p className="eyebrow">Account</p>
      <h1 className="title">{isRegister ? "Create account" : "Sign in"}</h1>
      <form onSubmit={onSubmit} className="stack">
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="input"
          value={email}
          disabled={loading}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
        />
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          className="input"
          value={password}
          disabled={loading}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        />
        {isRegister ? (
          <p className="hint">密码至少 8 位（与服务器校验一致）</p>
        ) : null}
        <button type="submit" className="btn-primary" disabled={!canSubmit}>
          {loading ? "Please wait…" : isRegister ? "Sign up" : "Continue"}
        </button>
      </form>
      <p className="auth-switch">
        {isRegister ? (
          <>
            已有账号？
            <button
              type="button"
              className="link-btn"
              disabled={loading}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              去登录
            </button>
          </>
        ) : (
          <>
            没有账号？
            <button
              type="button"
              className="link-btn"
              disabled={loading}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              去注册
            </button>
          </>
        )}
      </p>
      {error ? (
        <p role="alert" className="alert">
          {error}
        </p>
      ) : null}
    </main>
  );
}
