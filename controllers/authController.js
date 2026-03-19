import User from '../models/user.js'
import jwt from "jsonwebtoken";
// ■■ Helper: create JWT + send as both cookie and JSON ■■■■■■■■■■
const sendTokenResponse = (user, statusCode, res) => {
    const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: /*process.env.JWT_EXPIRE || */'7d'}
    );
    const cookieOptions = {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        httpOnly: true, // JS in browser CANNOT read this — XSS protection
        secure: process.env.NODE_ENV === "production", // HTTPS only in prod
    };
    res
        .status(statusCode)
        .cookie("token", token, cookieOptions) // set httpOnly cookie
        .json({
            success: true,
            token, // also in body — useful for Postman / mobile apps
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
};
//Register
// POST /api/auth/register | Public
export const register = async (req, res) => {
    try {
        const { name, password } = req.body;
        const email = req.body.email.toLowerCase().trim();
// Check for existing account first
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "An account with this email! already exists",
            });
        }
// Password is hashed automatically by the pre-save hook in the file user.js
        const user = await new User({ name, email, password });
        const savedUser = user.save()
// User is immediately "logged in" after registering
        sendTokenResponse(user, 201, res);
    } catch (error) {
        res.status(500).json({ success: false, Error: error.message });
    }
};


export const login = async (req, res) => {
    try {
        const password = req.body.password;
        const email = req.body.email.toLowerCase().trim();
// Validate early — don't waste a DB round-trip on empty fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide both email and password",
            });
        }
// .select("+password") overrides select:false from the schema.
// We NEED the hashed password here to compare against.
        const user = await User.findOne({email}).select("+password");
        if (!user) {
// Security: never reveal which field was wrong.
// "Invalid credentials" for both wrong email AND wrong password.
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        }
        // Use the model instance method — bcrypt compares hashes internally
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        }
// Both checks passed — issue the token
        sendTokenResponse(user, 200, res);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
// GET /api/auth/logout | Private
export const logout = (req, res) => {
// Overwrite the cookie with an already-expired one.
// This tells the browser to delete it immediately.
    res
        .cookie("token", "none", {
            expires: new Date(Date.now() + 10 * 1000), // 10 seconds
            httpOnly: true,
        })
        .status(200)
        .json({ success: true, message: "Logged out successfully" });
};
//GET /api/auth/me | Private
export const getMe = async (req, res) => {
// req.user is attached by our protect middleware.
// By the time this runs, we already know the user is authenticated.
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, user });
};