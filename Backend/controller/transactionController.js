import { TransactionModel } from "../models/Transaction.js";

export async function getTransactions(req, res) {

  const { type, category, q } = req.query; // "expense" or "income"

    try {
        const transactions = await TransactionModel.findAllByUser(
        req.userId, { type, category, q });

        res.json(transactions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not fetch transactions" });
    }
}

// type: "expense" | "income" — same endpoint handles both
export async function addTransaction(req, res) {

  const { categoryId, description, amount, type, occurredOn } = req.body;

  if(!description || !amount || !type) {
    return res.status(400).json({ error: "description, amount, and type are required" });
  }
  if(!["expense", "income"].includes(type)) {
    return res.status(400).json({ error: "type must be either 'expense' or 'income'" });
  }

  try{
    const transaction = await TransactionModel.create({
        userId:req.userId,
        categoryId,
        description, 
        amount, 
        type, 
        occurredOn
  })
  res.status(201).json(transaction);

 } catch(err) {
        console.error(err);
        res.status(500).json({ error: "Could not create transaction" });
    }
}

export async function updateTransaction(req, res) {
 const { description, amount, type, occurredOn, categoryId } = req.body;
 try{
    const updatedTransaction = await TransactionModel.update({
        id: req.params.id,
        userId: req.userId,
        description,
        amount, 
        type,
        occurredOn,
        categoryId  
    }) 
    if(!updatedTransaction){
        return res.status(404).json({ error: "Transaction not found" });
    }
    res.json(updatedTransaction);

 }catch(err) { 
    console.error(err); 
    res.status(500).json({ error: "Could not update transaction" });    
  }

}

export async function deleteTransaction(req, res) {
    try {
        const deleted = await TransactionModel.remove({ 
            id: req.params.id, userId: req.userId });
        if (!deleted) return res.status(404).json({ error: "Transaction not found" });
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Could not delete transaction" });
    }
}

export async function getSummary(req, res) {
    
 try {
  const { income, expense } = await TransactionModel.getSummary(req.userId);    
  res.json({ 
    income:Number(income), 
    expense:Number(expense),
    balance:Number(income) - Number(expense)     
});
 } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch summary" });
  } 
}