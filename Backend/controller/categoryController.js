import { CategoryModel } from "../models/Category.js";


export async function getCategories(req, res) {
 try {
    const userId = req.userId;

    const categories = await CategoryModel.findAllByUser(userId);
    res.json(categories);
 } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not fetch categories" });
 }
}

export async function addCategory(req, res) {
    // from DB
 const { name, icon, color, budget } = req.body;
    // category name is required    
    if (!name) {
        return res.status(400).json({ error: "Category name is required" });
     }

 try{
        // create category in DB    
    const category = await CategoryModel.create({
        userId: req.userId,
        name,
        icon,
        color,
        budget,
    });

    res.status(201).json(category);

 } catch (error) {
    // handle unique constraint violation for category name
    if (error.code === '23505') {
        return res.status(400).json({ error: "Category name must be unique" });
    }   
    console.error(error);
    res.status(500).json({ error: "Could not create category" });
 }

}

export async function updateCategory(req, res) {
    // from DB
  const {name, icon, color, budget} = req.body;

  try{
    // update category in DB    
    const updatedCategory = await CategoryModel.update({
        id: req.params.id,
        userId: req.userId,    
        name,
        icon,
        color,
        budget
    });
    // if category not found, return 404
    if (!updatedCategory) { 
        return res.status(404).json({ error: "Category not found" });   
    }

    res.json(updatedCategory);

  } catch (error) {

    console.error(error);
    res.status(500).json({ error: "Could not update category" });
  }

}

export async function deleteCategory(req, res) {
    try {

        const deletedCategory = await CategoryModel.remove({
            id: req.params.id,
            userId: req.userId  
        }); 

        if (!deletedCategory) {
            return res.status(404).json({ error: "Category not found" });
        }   

        res.json({success: true, message: "Category deleted successfully"});    

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Could not delete category" });
    }

}

