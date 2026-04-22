/**
 * AI 对话：POST /api/message，body { input }，成功读 body.data。
 */
import type { ChangeEvent, FormEvent } from "react";
import { useState } from "react";

type MessageResponse = {
  message?: string;
  msg?: string;
  data?: unknown;
};

export default function ChatPage() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setReply("");
    setLoading(true);

    try {
      const res = await fetch("/api/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: message.trim() }),
      });

      const body = (await res.json()) as MessageResponse;
      if (!res.ok) {
        const msg = body?.message ?? body?.msg ?? res.statusText ?? "请求失败";
        throw new Error(`HTTP ${res.status}：${msg}`);
      }
      if (typeof body?.data !== "string") {
        throw new Error("响应缺少字符串字段 data");
      }
      setReply(body.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="glass-card chat-card">
      <p className="eyebrow">AI Demo</p>
      <h1 className="title">Chat</h1>
      <p className="lede">
        输入内容经 Vite 代理到 <code>/api</code>，由服务端转发模型。
      </p>
      <form onSubmit={onSubmit} className="stack">
        <label htmlFor="msg" className="label">
          Message
        </label>
        <textarea
          id="msg"
          rows={4}
          className="input textarea"
          value={message}
          disabled={loading}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)}
        />
        <button type="submit" className="btn-primary" disabled={loading || !message.trim()}>
          {loading ? "Sending…" : "Send"}
        </button>
      </form>
      {reply ? (
        <section className="stack reply-block">
          <h2 className="reply-title">Reply</h2>
          <pre className="reply-pre">{reply}</pre>
        </section>
      ) : null}
      {error ? (
        <p role="alert" className="alert">
          {error}
        </p>
      ) : null}
    </main>
  );
}
