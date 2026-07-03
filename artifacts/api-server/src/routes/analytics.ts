import { Router } from "express";
import { db, inventoryTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { getDaysRemaining, getPriority, enrichItem } from "../lib/expiry";
import { desc } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

router.get("/analytics/expiry-trend", requireAuth, async (req, res) => {
  try {
    const items = await db.select().from(inventoryTable);
    const weeks = [];
    const weekMap: Record<string, { expiring: number; expired: number }> = {};
    for (let i = 7; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      const label = `W${start.toLocaleDateString("default", { month: "short", day: "numeric" })}`;
      weeks.push({ label, startDate: start.toISOString().split("T")[0], endDate: end.toISOString().split("T")[0] });
      weekMap[label] = { expiring: 0, expired: 0 };
    }

    for (const item of items) {
      const days = getDaysRemaining(item.expiryDate);
      for (const w of weeks) {
        if (item.expiryDate >= w.startDate && item.expiryDate <= w.endDate) {
          if (days < 0) weekMap[w.label].expired++;
          else weekMap[w.label].expiring++;
        }
      }
    }

    res.json(weeks.map(w => ({ week: w.label, ...weekMap[w.label] })));
  } catch (err) {
    logger.error({ err }, "Expiry trend error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/analytics/value-by-category", requireAuth, async (req, res) => {
  try {
    const items = await db.select().from(inventoryTable);
    const catMap: Record<string, { value: number; count: number }> = {};
    for (const item of items) {
      const cat = item.category;
      if (!catMap[cat]) catMap[cat] = { value: 0, count: 0 };
      catMap[cat].value += parseFloat(item.price as string) * item.quantity;
      catMap[cat].count++;
    }
    res.json(Object.entries(catMap).map(([category, d]) => ({
      category,
      value: Math.round(d.value * 100) / 100,
      count: d.count,
    })));
  } catch (err) {
    logger.error({ err }, "Value by category error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/analytics/waste-cost", requireAuth, async (req, res) => {
  try {
    const items = await db.select().from(inventoryTable);
    const months: string[] = [];
    const monthMap: Record<string, { cost: number; items: number }> = {};

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = d.toLocaleString("default", { month: "short", year: "2-digit" });
      months.push(key);
      monthMap[key] = { cost: 0, items: 0 };
    }

    for (const item of items) {
      const days = getDaysRemaining(item.expiryDate);
      if (days < 0) {
        const expiry = new Date(item.expiryDate);
        const key = expiry.toLocaleString("default", { month: "short", year: "2-digit" });
        if (monthMap[key]) {
          monthMap[key].cost += parseFloat(item.price as string) * item.quantity;
          monthMap[key].items++;
        }
      }
    }

    res.json(months.map(month => ({
      month,
      cost: Math.round(monthMap[month].cost * 100) / 100,
      items: monthMap[month].items,
    })));
  } catch (err) {
    logger.error({ err }, "Waste cost error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/analytics/top-expiring", requireAuth, async (req, res) => {
  try {
    const rows = await db.select().from(inventoryTable);
    const enriched = rows.map(enrichItem)
      .filter(i => i.priority !== "safe")
      .sort((a, b) => a.daysRemaining - b.daysRemaining)
      .slice(0, 10);
    res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Top expiring error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
