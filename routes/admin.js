import express from 'express';
const router = express.Router();
import { protect, authorize }  from "../middleware/protect.js";
// Middleware chain: protect → authorize("admin") → handler
// ALL three must pass in sequence for the handler to run.
// If protect fails → authorize never runs → handler never runs.
// If protect passes but authorize fails → handler never runs.
router.get(
    "/dashboard",
    protect,
    authorize("admin"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: `Welcome, ${req.user.name}! You have admin access.`,
            data: { totalUsers: 1042, activeToday: 87 }
        });
    }
);
export default router;