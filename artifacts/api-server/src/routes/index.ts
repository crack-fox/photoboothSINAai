import { Router, type IRouter } from "express";
import healthRouter from "./health";
import scenariosRouter from "./scenarios";
import photosRouter from "./photos";

const router: IRouter = Router();

router.use(healthRouter);
router.use(scenariosRouter);
router.use(photosRouter);

export default router;
