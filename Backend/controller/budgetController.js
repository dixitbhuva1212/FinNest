import { BudgetModel } from "../models/Budget.js";

export async function getBudgets(req, res) {
 try {
    const userId = req.userId;
    const budgets = await BudgetModel.findAllByUser(userId);
    res.json(budgets);

  } catch (error) {
    console.error("Error fetching budgets:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function addBudget(req, res) {
  const { categoryId, limitAmount, periodMonth, periodYear } = req.body;

    if (!categoryId || !limitAmount || !periodMonth || !periodYear) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  if (typeof limitAmount !== "number" || limitAmount <= 0) {
    return res.status(400).json({ error: "Limit amount must be a positive number" });
  } 
  try{
    const budget = await BudgetModel.create({
        userId: req.userId,
        categoryId,
        limitAmount,
        periodMonth,
        periodYear,
    })
    res.status(201).json(budget);
  }catch (error) {
    console.error("Error adding budget:", error);
    res.status(500).json({ error: "Internal server error" });
  }

}

export async function deleteBudget(req, res) {
  try {
    const deleted = await BudgetModel.remove({ id: req.params.id, userId: req.userId });
    if (!deleted) {
      return res.status(404).json({ error: "Budget not found" });
    }
    return res.status(200).json({ success: true }); // was missing — request used to hang
  } catch (error) {
    console.error("Error deleting budget:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}