import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
const app=express();app.use(cors());app.use(express.json());
app.get('/api/health',(_req,res)=>res.json({status:'ok',database:mongoose.connection.readyState===1?'connected':'connecting'}));
const port=process.env.PORT||8000;await mongoose.connect(process.env.MONGO_URI);app.listen(port,()=>console.log(`API listening on http://localhost:${port}`));
