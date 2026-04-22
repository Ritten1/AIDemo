import { Request, Response } from "express";

import { config } from "../config";
import axios from "axios";
import { HttpException } from "../utils/HttpException";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { summarize } from "../utils/fun";

export const chatMessage = async (req: Request, res: Response) => {
  const { input } = req.body;
  console.log("aaaa@@@@@@@@@@@@@@@@@@@@@", input);
  if (!input) {
    return res.status(400).json({
      code: 400,
      message: "未传input参数",
    });
  }
  try {
    // 2. 调用 AI 接口
    const aiResponse = await axios.post(
      `${config.openai.baseUrl}/chat/completions`,
      {
        model: config.openai.model,
        messages: [
          {
            role: "user",
            content: input,
          },
        ],
        stream: true,
        temperature: 0.2,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.openai.apiKey}`,
        },
        responseType: "stream",
      },
    );

    // 3. 提取 AI 返回的内容
    const aiReply = aiResponse.data.choices[0].message.content;
    console.log("aiReply", aiReply);
    // 4. 返回给前端
    res.json({
      code: 200,
      msg: "成功",
      data: aiReply,
    });
  } catch (err) {
    console.error("AI 调用失败：", err);
    throw new HttpException(500, "AI 服务异常，请稍后重试");
  }
};

export const chatHello = async (req: Request, res: Response) => {
  const started = Date.now();
  const message = req.body?.message;
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ message: "缺少非空字符串字段 message" });
  }
  const trimmed = message.trim();
  console.log("[chat] prompt summary:", summarize(trimmed));

  if (!process.env.OPENAI_API_KEY) {
    console.error("[chat] missing OPENAI_API_KEY");
    return res.status(500).json({ message: "服务器未配置 OPENAI_API_KEY" });
  }

  const timeoutMs = Number(process.env.OPENAI_TIMEOUT_MS || 120000);
  const model = new ChatOpenAI({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.2,
    apiKey: process.env.OPENAI_API_KEY,
    timeout: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 120000,
    ...(process.env.OPENAI_BASE_URL
      ? { configuration: { baseURL: process.env.OPENAI_BASE_URL } }
      : {}),
  });

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", "You are a helpful assistant. Reply concisely."],
    ["human", "{message}"],
  ]);

  try {
    // 为何用 pipe：PromptTemplate 与 ChatModel 都是 Runnable，pipe 后一次 invoke 走完链路（少魔法）。
    const chain = prompt.pipe(model);
    const out = await chain.invoke({ message: trimmed });
    const reply = typeof out.content === "string" ? out.content : String(out.content ?? "");
    console.log("[chat] ok ms:", Date.now() - started);
    res.json({ reply });
  } catch (err) {
    console.error("[chat] error ms:", Date.now() - started);
    console.error(err && (err as Error).stack ? (err as Error).stack : err);
    const msg = err instanceof Error ? err.message : "模型调用失败";
    res.status(500).json({ message: msg });
  }
};
