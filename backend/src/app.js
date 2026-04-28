import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import session from 'express-session';
import mongoose from 'mongoose';
import 'dotenv/config';
import router from './routes/index.js';

const app = express();
const server = app; // For Socket.io attachment
const SESSION_SECRET = process.env.SESSION_SECRET || process.env.JWT_SECRET || 'fallback_session_secret';

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(cookieParser());
app.use(session({
  name: 'localbizconnect.sid',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', router);

export async function connectDB() {
  const uri = process.env.MONGO_URL || process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URL or MONGO_URI is not set in .env');
  await mongoose.connect(uri);
  console.log('Connected');
}

export default app;
  
