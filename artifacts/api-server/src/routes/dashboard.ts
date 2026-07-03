import { Router } from "express";
import { db, inventoryTable, alertsTable } from "@workspace/db";
import { count, sum, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { getDaysRemaining, getPriority } from "../lib/expiry";
import { logger } from "../lib/logger";

const router = Router();

router.get("/dashboard", requireAuth, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const in3Days = new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0];

    const [items, recentAlerts] = await Promise.all([
      db.select().from(inventoryTable),
      db.select().from(alertsTable).orderBy(sql`${alertsTable.createdAt} desc`).limit(10),
    ]);

    let totalValue = 0;
    let wasteEstimate = 0;
    let expiringToday = 0;
    let expiringIn3Days = 0;
    let expiredCount = 0;
    let safeCount = 0;

    for (const item of items) {
      const price = parseFloat(item.price as string);
      const value = price * item.quantity;
      const days = getDaysRemaining(item.expiryDate);
      const priority = getPriority(days);
      totalValue += value;
      if (priority === "expired") {
        expiredCount++;
        wasteEstimate += value;
      } else if (priority === "safe") {
        safeCount++;
      }
      if (item.expiryDate === today) expiringToday++;
      if (item.expiryDate >= today && item.expiryDate <= in3Days) expiringIn3Days++;
    }

    const safePercentage = items.length > 0 ? Math.round((safeCount / items.length) * 100) : 100;

    const formattedAlerts = recentAlerts.map(a => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
    }));

    res.json({
      totalProducts: items.length,
      totalValue: Math.round(totalValue * 100) / 100,
      expiringToday,
      expiringIn3Days,
      expiredProducts: expiredCount,
      wasteEstimate: Math.round(wasteEstimate * 100) / 100,
      safePercentage,
      recentAlerts: formattedAlerts,
    });
  } catch (err) {
    logger.error({ err }, "Dashboard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/monthly-trend", requireAuth, async (req, res) => {
  try {
    const items = await db.select().from(inventoryTable);
    const monthMap: Record<string, { wasteCount: number; wasteValue: number }> = {};

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString("default", { month: "short", year: "2-digit" });
      months.push(key);
      monthMap[key] = { wasteCount: 0, wasteValue: 0 };
    }

    for (const item of items) {
      const days = getDaysRemaining(item.expiryDate);
      if (days < 0) {
        const expiry = new Date(item.expiryDate);
        const key = expiry.toLocaleString("default", { month: "short", year: "2-digit" });
        if (monthMap[key]) {
          monthMap[key].wasteCount++;
          monthMap[key].wasteValue += parseFloat(item.price as string) * item.quantity;
        }
      }
    }

    res.json(months.map(month => ({
      month,
      wasteCount: monthMap[month].wasteCount,
      wasteValue: Math.round(monthMap[month].wasteValue * 100) / 100,
    })));
  } catch (err) {
    logger.error({ err }, "Monthly trend error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/category-distribution", requireAuth, async (req, res) => {
  try {
    const items = await db.select().from(inventoryTable);
    const catMap: Record<string, { count: number; value: number }> = {};

    for (const item of items) {
      const cat = item.category;
      if (!catMap[cat]) catMap[cat] = { count: 0, value: 0 };
      catMap[cat].count++;
      catMap[cat].value += parseFloat(item.price as string) * item.quantity;
    }

    res.json(Object.entries(catMap).map(([category, data]) => ({
      category,
      count: data.count,
      value: Math.round(data.value * 100) / 100,
    })));
  } catch (err) {
    logger.error({ err }, "Category distribution error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
