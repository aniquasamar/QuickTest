import 'dotenv/config';
import express from 'express';import cors from 'cors';import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
const app=express();app.use(cors({origin:process.env.CLIENT_URL?.split(',')||'http://localhost:5173'}));app.use(express.json());
app.get('/api/health',(_req,res)=>res.json({status:'ok'}));app.use('/api/auth',authRoutes);
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({message:'Server error.'});});
const port=process.env.PORT||8000;await mongoose.connect(process.env.MONGO_URI);app.listen(port,()=>console.log(`API listening on http://localhost:${port}`));
