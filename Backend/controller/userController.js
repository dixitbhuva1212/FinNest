import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/User.js";

// .env  →  db.js  →  User.js (model)  →  userController.js  →  userRoutes.js

// Token generation function
function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// POST /api/auth/register  { name, email, password }
export async function register(req, res) {

  // All user not exits,
  // password.length ,
  // existing user check,
  // password hashing,
  // create user in db,
  // generate jwt token,
  // return token and user info


  const { name, email, password} = req.body; 

  // user all input validation
  if (!name || !email || !password) { 
    return res.status(400).json({ message: "Name, email, and password are required." });  
  }
  // password length validation
  if(password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters long." });
  } 

  try {
  // Check if user already exists 
  const existingUser = await UserModel.findByEmail(email);  
  if (existingUser) {
    return res.status(400).json({ message: "User with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10); // Hash the password  

  const newUser = await UserModel.create({ name, email, passwordHash });
   // Create the user in the database
  const token = signToken(newUser.id); // Generate JWT token
  res.status(201).json({ token, user: newUser }); // Return the token and user information

  } catch (error) {

    console.error("Error during user registration:", error);
    res.status(500).json({ message: "Internal server error." });
  } 

}

// POST /api/auth/login  { email, password }
export async function login(req, res) {

  const {email,password} = req.body;

  // input validation 
  if(!email || !password){
    return res.status(400).json({message:"Email and password are required."});
  }
  try {
    // Check if user exists findByEmail
    const user = await UserModel.findByEmail(email);
    if(!user){
      return res.status(400).json({message:"Invalid email or password."});
    }

    // Compare password with hashed password  
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if(!isMatch){
      return res.status(400).json({
        message:"Invalid email or password."
      });
    }


      const token = signToken(user.id); // Generate JWT token
      res.json({token,user: { id: user.id, name: user.name, email: user.email } }); // Return the token and user information

      
  } catch (error) {
    console.error("Error during user login:", error);
    res.status(500).json({ message: "Internal server error." });
  }

}

// GET /api/auth/me  (requires auth middleware — req.userId already set)
export async function getMe(req, res) {

  try {
    const user = await UserModel.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.json({ user });
  } catch (error) {
    console.error("Error fetching user data:", error);
    res.status(500).json({ message: "Internal server error." });
  }

}
export async function logout(req, res) {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
}