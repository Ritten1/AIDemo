import { Router } from "express";

import { chatHello, chatMessage } from "../controllers/chat.controller";
import authRoutes from "./auth.routes";

const apiRouter = Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/chat", chatHello);
apiRouter.use("/message", chatMessage);

export default apiRouter;
