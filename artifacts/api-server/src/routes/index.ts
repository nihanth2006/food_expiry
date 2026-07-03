import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import inventoryRouter from "./inventory";
import dashboardRouter from "./dashboard";
import alertsRouter from "./alerts";
import fefoRouter from "./fefo";
import analyticsRouter from "./analytics";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(inventoryRouter);
router.use(dashboardRouter);
router.use(alertsRouter);
router.use(fefoRouter);
router.use(analyticsRouter);
router.use(reportsRouter);

export default router;
