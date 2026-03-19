import jwt from "jsonwebtoken";
import User from "../models/user.js";
import express from "express";
const router = express.Router();
// ■■ protect: authenticate every private request ■■■■■■■■■■■■■■■■
export const protect = async (req, res, next) => {
    let token;
// Strategy 1: Authorization header (used by Postman, mobile apps)
// Expected format: Authorization: Bearer <token>
    if (req.headers.authorization?.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
    }
// Strategy 2: httpOnly cookie (set by our login handler)
// Browsers send cookies automatically with every request
    else if (req.cookies?.token) {
        token = req.cookies.token;
    }
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Not authorized — no token provided",
        });
    }
    try {
// jwt.verify() does TWO things simultaneously:
// 1. Validates the signature (proves it wasn't tampered with)
// 2. Checks the expiry (rejects tokens past their exp date)
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
// decoded = { id: "...", role: "...", iat: ..., exp: ... }
// Confirm the user still exists in DB.
// What if the account was deleted after the token was issued?
// Without this check, a deleted user's token would still work.
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User belonging to this token no longer exists",
            });
        }
// Attach user to request — all downstream handlers can now use req.user
        req.user = user;
        next(); // pass control to next middleware or route handler
    } catch (error) {
// JsonWebTokenError → signature mismatch (token was tampered)
// TokenExpiredError → token is past its expiry date
        return res.status(401).json({
            success: false,
            message: "Not authorized — invalid or expired token",
        });
    }
};


// ■■ authorize: restrict access by role ■■■■■■■■■■■■■■■■■■■■■■■■■
// Usage: router.delete("/user/:id", protect, authorize("admin"), handler)
export const authorize = (...roles) => {
// Returns a middleware function that "closes over" the roles array
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
// 403 Forbidden: we KNOW who you are, but you lack permission.
// (vs 401 Unauthorized: we don't know who you are at all)
            return res.status(403).json({
                success: false,
                message: `Role '${req.user.role}' is not authorized for this route`,
            });
        }
        next();
    };
};
// ■■ Real-world usage examples ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// Only admins can delete users:
/*router.delete("/user/:id", protect, authorize("admin"), deleteUser);

// Both admins and moderators can approve posts:
router.patch("/post/:id/approve", protect, authorize("admin", "moderator"), approvePost);
// Any authenticated user can view their profile:
router.get("/profile", protect, getProfile);

export default router;*/