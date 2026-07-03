import { Router } from "express";
import { db, alertsTable, inventoryTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { getDaysRemaining, getPriority } from "../lib/expiry";
import { logger } from "../lib/logger";

const router = Router();

async function syncAlerts() {
  try {
    const items = await db.select().from(inventoryTable);
    for (const item of items) {
      const days = getDaysRemaining(item.expiryDate);
      const priority = getPriority(days);
      if (priority === "expired") {
        await db.insert(alertsTable).values({
          type: "expired",
          message: `${item.name} (Batch: ${item.batchNumber || "N/A"}) has expired`,
          severity: "critical",
          inventoryItemId: item.id,
          productName: item.name,
        }).onConflictDoNothing();
      } else if (priority === "critical") {
        await db.insert(alertsTable).values({
          type: "expiring_soon",
          message: `${item.name} expires in ${days} day${days === 1 ? "" : "s"} - Critical`,
          severity: "critical",
          inventoryItemId: item.id,
          productName: item.name,
        }).onConflictDoNothing();
      } else if (priority === "warning") {
        await db.insert(alertsTable).values({
          type: "expiring_soon",
          message: `${item.name} expires in ${days} days`,
          severity: "warning",
          inventoryItemId: item.id,
          productName: item.name,
        }).onConflictDoNothing();
      }
      if (item.quantity <= 5) {
        await db.insert(alertsTable).values({
          type: item.quantity <= 2 ? "critical_stock" : "low_stock",
          message: `${item.name} has low stock: ${item.quantity} units remaining`,
          severity: item.quantity <= 2 ? "critical" : "warning",
          inventoryItemId: item.id,
          productName: item.name,
        }).onConflictDoNothing();
      }
    }
  } catch (err) {
    logger.error({ err }, "Sync alerts error");
  }
}

router.get("/alerts", requireAuth, async (req, res) => {
  try {
    await syncAlerts();
    const { type, read } = req.query as Record<string, string>;
    const conditions = [];
    if (type) conditions.push(eq(alertsTable.type, type as any));
    if (read !== undefined) conditions.push(eq(alertsTable.isRead, read === "true"));

    const rows = await db.select().from(alertsTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(alertsTable.createdAt);

    res.json(rows.map(a => ({ ...a, createdAt: a.createdAt.toISOString() })));
  } catch (err) {
    logger.error({ err }, "List alerts error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/alerts/:id/read", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.update(alertsTable).set({ isRead: true }).where(eq(alertsTable.id, id)).returning();
    if (!row) {
      res.status(404).json({ error: "Alert not found" });
      return;
    }
    res.json({ ...row, createdAt: row.createdAt.toISOString() });
  } catch (err) {
    logger.error({ err }, "Mark alert read error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
