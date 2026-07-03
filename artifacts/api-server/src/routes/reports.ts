import { Router } from "express";
import { db, reportsTable, inventoryTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { enrichItem, getDaysRemaining } from "../lib/expiry";
import { logger } from "../lib/logger";

const router = Router();

router.get("/reports", requireAuth, async (req, res) => {
  try {
    const rows = await db.select().from(reportsTable).orderBy(reportsTable.createdAt);
    res.json(rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })));
  } catch (err) {
    logger.error({ err }, "List reports error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/reports/generate", requireAuth, async (req, res) => {
  try {
    const { type, format } = req.body;
    if (!type || !format) {
      res.status(400).json({ error: "Type and format are required" });
      return;
    }

    const [report] = await db.insert(reportsTable).values({ type, format, status: "pending" }).returning();

    const items = await db.select().from(inventoryTable);
    const enriched = items.map(enrichItem);

    let data: unknown;
    if (type === "inventory") {
      data = enriched;
    } else if (type === "expiry") {
      data = enriched.filter(i => i.priority !== "safe");
    } else if (type === "waste") {
      data = enriched.filter(i => i.priority === "expired");
    }

    const [updated] = await db.update(reportsTable)
      .set({ status: "completed", downloadUrl: `/api/reports/${report.id}/download` })
      .where((reportsTable.id as any) === report.id)
      .returning();

    const final = updated || { ...report, status: "completed", downloadUrl: `/api/reports/${report.id}/download` };
    res.json({ ...final, createdAt: new Date(final.createdAt).toISOString() });
  } catch (err) {
    logger.error({ err }, "Generate report error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
