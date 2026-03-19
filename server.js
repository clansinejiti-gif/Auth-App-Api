import express from "express";
import 'dotenv/config';
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";

import authRoute from './routes/auth.js'
import adminRoute from './routes/admin.js'
// ■■ Load .env FIRST 
// Must run before anything else reads process.env
// dotenv.config();
// ■■ Connect to Database
connectDB();
const app = express();
// ■■ Global Middleware
app.use(express.json()); // parse JSON request bodies

app.use(express.urlencoded({ extended: true })); // parse form data bodies

app.use(cookieParser()); // parse cookies (for httpOnly token auth)


// ■■ Mount Route Handlers
app.use("/api/auth", authRoute);

app.use("/api/admin", adminRoute);

// Health check endpoint

app.get("/", (req, res) => res.json({ message: "Auth API is running" }));
// ■■ Start Server 
const PORT = parseInt(process.env.PORT) || 8080;
app.listen(PORT, '0.0.0.0' ,() => {
    console.log(`Server running at http://localhost:${PORT} [${process.env.NODE_ENV}]`)
})