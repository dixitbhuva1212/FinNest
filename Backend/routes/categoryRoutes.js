import { Router } from "express";
import { addCategory, deleteCategory, getCategories, updateCategory } from "../controller/categoryController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", getCategories);
router.post("/", addCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;