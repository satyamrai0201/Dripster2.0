import express from "express";
import { insertAddressSchema } from "../../shared/schema.js";
import { storage } from "../storage.js";

const router = express.Router();
const owner = (req: express.Request) => String((req.user as { id: string }).id);

router.get("/", async (req, res, next) => {
  try { res.json(await storage.getUserAddresses(owner(req))); } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = insertAddressSchema.safeParse({ ...req.body, userId: owner(req) });
    if (!parsed.success) return res.status(400).json({ message: "Please provide a complete address." });
    const current = await storage.getUserAddresses(owner(req));
    if (parsed.data.isDefault || current.length === 0) {
      await Promise.all(current.filter(a => a.isDefault).map(a => storage.updateAddress(a.id, { isDefault: false })));
      parsed.data.isDefault = true;
    }
    res.status(201).json(await storage.createAddress(parsed.data));
  } catch (error) { next(error); }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = (await storage.getUserAddresses(owner(req))).find(a => a.id === id);
    if (!existing) return res.status(404).json({ message: "Address not found." });
    const { id: _id, userId: _userId, createdAt: _createdAt, updatedAt: _updatedAt, ...fields } = req.body;
    if (fields.isDefault) {
      const all = await storage.getUserAddresses(owner(req));
      await Promise.all(all.filter(a => a.isDefault && a.id !== id).map(a => storage.updateAddress(a.id, { isDefault: false })));
    }
    const updated = await storage.updateAddress(id, fields);
    res.json(updated);
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = (await storage.getUserAddresses(owner(req))).find(a => a.id === id);
    if (!existing) return res.status(404).json({ message: "Address not found." });
    await storage.deleteAddress(id);
    res.status(204).end();
  } catch (error) { next(error); }
});

export const addressRoutes = router;
