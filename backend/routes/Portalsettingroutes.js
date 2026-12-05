import { Router } from "express";
import PortalSetting from "../models/Portalsetting.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// Public read endpoint for Homepage "Our Students, Our Results" 8 cards
router.get("/public/home-results", async (req, res) => {
  try {
    const doc = await PortalSetting.findOne({ key: "home_results_cards" });
    res.json({ cards: Array.isArray(doc?.value) ? doc.value : null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.use(requireAuth);

router.get("/", requireRole("admin"), async (req, res) => {
  res.json(await PortalSetting.find());
});

router.put("/:key", requireRole("admin"), async (req, res) => {
  try {
    const item = await PortalSetting.findOneAndUpdate(
      { key: req.params.key },
      { value: req.body.value, category: req.body.category },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
