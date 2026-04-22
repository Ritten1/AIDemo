# AI 学习用最小骨架（React + Vite / Node + Express + LangChain）

同一仓库内 **`web/`** 与 **`server/`** 是两个独立的 pnpm 项目（**不是** monorepo / workspace）；根目录用 `concurrently` 一条命令同时起前后端开发进程，并附带 **Prettier** 格式化脚本。

## 技术栈（当前仓库）

| 区域 | 说明 |
| ---- | ---- |
| 根目录 | `concurrently`、`prettier`；`packageManager` 固定为 **pnpm@10.33.0**（可用 Corepack：`corepack enable`） |
| `web/` | **React 19**、**Vite 6**、`@vitejs/plugin-react`；开发服务器固定 **5173**（`strictPort: true`） |
| `server/` | **Express 4**、**TypeScript**、**tsx** 热重载；**Mongoose**（对话历史）；**LangChain** + **axios** |

## 环境要求

- Node.js **≥ 18**
- [pnpm](https://pnpm.io/)（建议与根目录 `packageManager` 字段一致）

## 5 分钟跑通

1. **安装依赖**（在仓库根目录执行，共三次装包）：

   ```bash
   pnpm install
   pnpm install -C web
   pnpm install -C server
   ```

2. **配置密钥**（不要提交 `.env`）：

   ```bash
   # Windows（cmd）
   copy server\.env.example server\.env
   # macOS / Linux
   cp server/.env.example server/.env
   ```

   编辑 `server/.env`：

   - 至少填 **`OPENAI_API_KEY`**。
   - 使用 **OpenAI 兼容接口**（本地网关、硅基流动等）时设置 **`OPENAI_BASE_URL`**（例如官方兼容：`https://api.openai.com/v1`；硅基流动示例见 `server/.env.example` 注释），并设好 **`OPENAI_MODEL`**（第三方模型名需与控制台一致，勿硬套 `gpt-4o-mini`）。
   - **`PORT`**：代码在未设置时默认 **3000**，且 `web/vite.config.js` 将 `/api` 代理到 **`http://127.0.0.1:3000`**。若 `.env` 使用其它端口（示例文件里曾为 `3001`），**必须**把 Vite 里 `server.proxy["/api"].target` 改成同一端口，否则前端无法打到后端。
   - 可选 **`OPENAI_TIMEOUT_MS`**：模型请求超时（毫秒）；不设时服务端按 **120000** 处理（见 `server/src/config` 与聊天逻辑）。
   - 可选 **`MONGODB_URI`**：配置后开放 **`/api/conversations/*`** 对话历史 CRUD；不配则该组接口返回 **503**，聊天接口仍可用。本地示例：`mongodb://127.0.0.1:27017/aidemo`。

3. **启动**（根目录）：

   ```bash
   pnpm dev
   ```

4. 浏览器打开终端里 Vite 提示的地址（**`http://localhost:5173`**），输入一句话点「发送」。

## HTTP API（`/api` 前缀）

开发时由 **Vite 代理** 转发同源 `/api/*`，无需单独配 CORS。

| 方法 | 路径 | 请求体 | 成功响应 | 说明 |
| ---- | ---- | ------ | -------- | ---- |
| `POST` | `/api/chat` | `{ "message": string }` | `{ "reply": string }` | **LangChain**（`ChatPromptTemplate` + `ChatOpenAI`）；`OPENAI_BASE_URL` 可选 |
| `POST` | `/api/message` | `{ "input": string }` | `{ "code": 200, "msg": "成功", "data": string }` | **axios** 直连 `{OPENAI_BASE_URL}/chat/completions`；**需配置可用的 `OPENAI_BASE_URL`**（与 Key、模型匹配） |

### 对话历史（需 `MONGODB_URI`）

统一成功形态多为 **`{ code: 200, data: ... }`**；错误为 **`{ code, msg }`**（经全局错误中间件）。

| 方法 | 路径 | 说明 |
| ---- | ---- | ---- |
| `GET` | `/api/conversations` | 分页列表；query：`page`、`limit` |
| `POST` | `/api/conversations` | 新建；body 可选 `{ "title": string }` |
| `GET` | `/api/conversations/:id` | 单条（含 `messages` 子文档数组） |
| `PATCH` | `/api/conversations/:id` | 改标题；body：`{ "title": string }` |
| `DELETE` | `/api/conversations/:id` | 删除整条对话 |
| `POST` | `/api/conversations/:id/messages` | 追加一条；body：`{ "role": "user"\|"assistant", "content": string }` |
| `PATCH` | `/api/conversations/:id/messages/:messageId` | 改单条；body 可选 `content` / `role` |
| `DELETE` | `/api/conversations/:id/messages/:messageId` | 删除单条消息 |

当前 **`web/src/App.jsx`** 默认调用 **`POST /api/message`**（读响应里的 **`data`**）。若要改回 LangChain 路径，可改为请求 **`/api/chat`** 并发送 **`message`**，解析 **`reply`**。

## 环境变量（`server/.env`）

| 变量 | 必填 | 说明 |
| ---- | ---- | ---- |
| `OPENAI_API_KEY` | 使用 `/api/chat` 时必填；`/api/message` 同样需要 | API Key（代码中不出现明文密钥） |
| `OPENAI_MODEL` | 否 | 默认 `gpt-4o-mini`；兼容变量 `AI_MODEL` |
| `OPENAI_BASE_URL` | 使用 `/api/message` 时**应视为必填**（需可拼出合法 `.../chat/completions`） | OpenAI 兼容 Base URL |
| `OPENAI_TIMEOUT_MS` | 否 | 毫秒；不设则服务端默认 120000 |
| `PORT` | 否 | 未设置时默认 **3000**；若修改须与 `web/vite.config.js` 代理一致 |
| `MONGODB_URI` | 否 | 不设则对话历史 API 返回 **503** |
| `NODE_ENV` | 否 | 默认 `development`；开发环境下 **`PORT` 不可为 5173**（与 Vite 冲突，服务端会拒绝启动） |

## 根目录脚本

| 命令 | 作用 |
| ---- | ---- |
| `pnpm dev` | 并行启动 `web`（Vite）与 `server`（tsx watch） |
| `pnpm format` | Prettier 写入格式化 |
| `pnpm format:check` | Prettier 仅检查 |

## 目录说明

- **`web/`**：前端 SPA，独立 `package.json` / `pnpm-lock.yaml`。
- **`server/`**：Express API，独立 `package.json` / `pnpm-lock.yaml`；源码含 `config`、`controllers`、`middleware`、`routes`、`utils`。
- **根目录**：只负责编排与共享格式化，**非** pnpm workspace。

## 包管理与 lockfile

使用 **pnpm**；提交 **三份** `pnpm-lock.yaml`：根、`web/`、`server/`（非 workspace，因此不是一份大锁文件）。

## 常见问题

- **端口被占用**：5173 被占用时 Vite 会因 `strictPort` 直接失败；后端改 `PORT` 后记得同步 **`web/vite.config.js`** 中 `server.proxy['/api'].target`。
- **Key 无效 / 401**：检查 `OPENAI_API_KEY`；兼容接口还要检查 `OPENAI_BASE_URL` 与 `OPENAI_MODEL` 是否匹配厂商文档。
- **前端能开但请求失败**：确认 `pnpm dev` 里 server 已启动；可对 `POST /api/chat` 发 `{"message":"hi"}` 测通（无 Key 时可能返回 500 提示未配置，但能确认路由可达）。
- **`Ignored build scripts: esbuild`**：若 `pnpm run build`（在 `web/`）失败，可在仓库根执行 `pnpm approve-builds` 后按提示允许 `esbuild` 的安装脚本，再重新安装依赖。

## 技术说明

- **流式 SSE**：未实现；当前两条接口均为**非流式** JSON 整段返回。若自行扩展，建议在本文档标注为「可选扩展」。
- 依赖精确版本以各目录 `package.json` 与 **`server/pnpm-lock.yaml`** 为准。骨架 API 在 **2026-04-18** 按当时稳定用法编写；若上游破坏性变更，以实现可运行为准调整 import 与调用方式。
