import { Router } from "express";
import AppSetting from "../models/Appsetting.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", requireRole("admin"), async (req, res) => {
  res.json(await AppSetting.find());
});

router.put("/:key", requireRole("admin"), async (req, res) => {
  try {
    const item = await AppSetting.findOneAndUpdate(
      { key: req.params.key },
      { value: req.body.value, category: req.body.category },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(item);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

export default router;