import { Router, type IRouter } from "express";
import healthRouter from "./health";
import resumeChatRouter from "./resumeChat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(resumeChatRouter);

export default router;
