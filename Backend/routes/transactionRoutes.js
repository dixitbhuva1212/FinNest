import { Router } from "express";
import { addTransaction, deleteTransaction, getTransactions, updateTransaction, getSummary } from "../controller/transactionController.js";  
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);


router.get("/", getTransactions);
router.post("/", addTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);
router.get("/summary", getSummary);

export default router;