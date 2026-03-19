import express from 'express';
const router = express.Router();
import { register, login, logout, getMe } from "../controllers/authController.js";
import {protect} from "../middleware/protect.js";


// ■■ Public routes — no authentication required ■■■■■■■■■■■■■■■■■
router.post("/register", register);


router.post("/login", login);



// ■■ Private routes — protect runs first ■■■■■■■■■■■■■■■■■■■■■■■
// If protect calls next(), the controller runs.
// If protect rejects, the controller never executes.
router.get("/me", protect, getMe);

router.get("/logout", protect, logout);

export default router;
