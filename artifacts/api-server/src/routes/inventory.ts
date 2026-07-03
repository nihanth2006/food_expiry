import { Router } from "express";
import { db, inventoryTable } from "@workspace/db";
import { eq, ilike, or, and, asc, desc, count, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
import { enrichItem } from "../lib/expiry";
import { logger } from "../lib/logger";

const router = Router();

router.get("/inventory", requireAuth, async (req, res) => {
  try {
    const { search, category, priority, supplier, page = "1", limit = "20", sortBy = "createdAt", sortOrder = "desc" } = req.query as Record<string, string>;
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 20, 100);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (search) {
      conditions.push(or(
        ilike(inventoryTable.name, `%${search}%`),
        ilike(inventoryTable.batchNumber, `%${search}%`),
        ilike(inventoryTable.supplierName, `%${search}%`),
        ilike(inventoryTable.category, `%${search}%`),
      ));
    }
    if (category) conditions.push(ilike(inventoryTable.category, `%${category}%`));
    if (supplier) conditions.push(ilike(inventoryTable.supplierName, `%${supplier}%`));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const allowedSortCols: Record<string, typeof inventoryTable.name> = {
      name: inventoryTable.name,
      expiryDate: inventoryTable.expiryDate,
      quantity: inventoryTable.quantity as any,
      price: inventoryTable.price as any,
      createdAt: inventoryTable.createdAt as any,
    };
    const sortCol = allowedSortCols[sortBy] ?? inventoryTable.createdAt;
    const orderFn = sortOrder === "asc" ? asc : desc;

    const [rows, totalRows] = await Promise.all([
      db.select().from(inventoryTable).where(where).orderBy(orderFn(sortCol)).limit(limitNum).offset(offset),
      db.select({ count: count() }).from(inventoryTable).where(where),
    ]);

    let items = rows.map(enrichItem);

    if (priority) {
      items = items.filter(i => i.priority === priority);
    }

    const total = totalRows[0]?.count ?? 0;
    res.json({
      items,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(Number(total) / limitNum),
    });
  } catch (err) {
    logger.error({ err }, "List inventory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/inventory", requireAuth, async (req, res) => {
  try {
    const { name, category, brand, batchNumber, quantity, price, purchaseDate, manufactureDate, expiryDate, storageLocation, supplierName, barcodeValue } = req.body;
    if (!name || !category || quantity === undefined || price === undefined || !expiryDate) {
      res.status(400).json({ error: "Required fields missing" });
      return;
    }
    const [row] = await db.insert(inventoryTable).values({
      name, category, brand, batchNumber,
      quantity: parseInt(quantity),
      price: parseFloat(price).toFixed(2),
      purchaseDate, manufactureDate, expiryDate,
      storageLocation, supplierName, barcodeValue,
    }).returning();
    res.status(201).json(enrichItem(row));
  } catch (err) {
    logger.error({ err }, "Create inventory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/inventory/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db.select().from(inventoryTable).where(eq(inventoryTable.id, id)).limit(1);
    if (!row) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    res.json(enrichItem(row));
  } catch (err) {
    logger.error({ err }, "Get inventory item error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/inventory/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, category, brand, batchNumber, quantity, price, purchaseDate, manufactureDate, expiryDate, storageLocation, supplierName, barcodeValue } = req.body;
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (category !== undefined) updateData.category = category;
    if (brand !== undefined) updateData.brand = brand;
    if (batchNumber !== undefined) updateData.batchNumber = batchNumber;
    if (quantity !== undefined) updateData.quantity = parseInt(quantity);
    if (price !== undefined) updateData.price = parseFloat(price).toFixed(2);
    if (purchaseDate !== undefined) updateData.purchaseDate = purchaseDate;
    if (manufactureDate !== undefined) updateData.manufactureDate = manufactureDate;
    if (expiryDate !== undefined) updateData.expiryDate = expiryDate;
    if (storageLocation !== undefined) updateData.storageLocation = storageLocation;
    if (supplierName !== undefined) updateData.supplierName = supplierName;
    if (barcodeValue !== undefined) updateData.barcodeValue = barcodeValue;

    const [row] = await db.update(inventoryTable).set(updateData as any).where(eq(inventoryTable.id, id)).returning();
    if (!row) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    res.json(enrichItem(row));
  } catch (err) {
    logger.error({ err }, "Update inventory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/inventory/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(inventoryTable).where(eq(inventoryTable.id, id));
    res.json({ success: true, message: "Item deleted" });
  } catch (err) {
    logger.error({ err }, "Delete inventory error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
