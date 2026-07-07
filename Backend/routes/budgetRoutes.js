import { Router } from "express";

import { addBudget, deleteBudget, getBudgets } from "../controller/budgetController.js";
import { requireAuth } from "../middleware/auth.js";



const router = Router();
router.use(requireAuth);

router.get("/", getBudgets);
router.post("/", addBudget);
router.delete("/:id", deleteBudget);

export default router;
