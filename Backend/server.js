import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import userRoutes from './routes/userRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
const app = express();

// Middleware
app.use(bodyParser.json());
app.use(cors({
     origin: 'https://fin-nest-nine.vercel.app',
     credentials: true
   }));
app.get('/', (req, res) => {
  res.send('Server is running!');
});

app.use('/api/user', userRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/transaction', transactionRoutes);
app.use('/api/budget', budgetRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});