import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config';
import router from './routes/index.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', router);

export async function connectDB() {
  const uri = process.env.MONGO_URL || process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URL or MONGO_URI is not set in .env');
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}

export default app;
  
