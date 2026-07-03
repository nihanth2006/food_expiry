import { Router } from "express";
import { db, inventoryTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { enrichItem, getPriority, getDaysRemaining } from "../lib/expiry";
import { logger } from "../lib/logger";

const router = Router();

router.get("/fefo", requireAuth, async (req, res) => {
  try {
    const rows = await db.select().from(inventoryTable);
    const items = rows.map(enrichItem).filter(i => i.priority !== "expired");

    items.sort((a, b) => a.daysRemaining - b.daysRemaining);

    const sellFirst = items
      .filter(i => i.priority === "critical")
      .map(i => ({
        item: i,
        sellPriority: "sell_first",
        reason: `Expires in ${i.daysRemaining} day${i.daysRemaining === 1 ? "" : "s"} — must be sold immediately`,
      }));

    const mediumPriority = items
      .filter(i => i.priority === "warning" && i.daysRemaining <= 15)
      .map(i => ({
        item: i,
        sellPriority: "medium_priority",
        reason: `Expires in ${i.daysRemaining} days — sell soon`,
      }));

    const lowPriority = items
      .filter(i => i.priority === "warning" && i.daysRemaining > 15)
      .map(i => ({
        item: i,
        sellPriority: "low_priority",
        reason: `Expires in ${i.daysRemaining} days — monitor`,
      }));

    res.json({ sellFirst, mediumPriority, lowPriority });
  } catch (err) {
    logger.error({ err }, "FEFO error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
