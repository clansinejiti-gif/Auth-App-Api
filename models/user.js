import mongoose from 'mongoose';
import bcrypt from "bcrypt";
const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Please provide a name"],
            trim: true, // removes leading/trailing whitespace
        },
        email: {
            type: String,
            required: [true, "Please provide an email"],
            unique: true, // MongoDB creates a unique index
            lowercase: true, // always store emails as lowercase
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                "Please provide a valid email",
            ],
        },
        password: {
            type: String,
            required: [true, "Please provide a password"],
            minlength: [6, "Password must be at least 6 characters"],
            select: false, // NEVER return password field in queries by default
        },
        role: {
            type: String,
            enum: ["user", "admin"], // only these two values are allowed
            default: "user",
        },
    },
    { timestamps: true }
);
// ■■ Pre-Save Hook: runs automatically before every .save() ■■■■■
UserSchema.pre("save", async function (next) {
// Skip re-hashing if password was not changed
// (e.g. user updates their name, not password)
    if (!this.isModified("password")) return next();
// genSalt(10): generates a random salt. "10" is the cost factor.
// Higher = more secure but slower. 10-12 is the industry standard.
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
   // next();
});
// ■■ Instance Method: compare plain-text vs stored hash ■■■■■■■■■
UserSchema.methods.comparePassword = async function (enteredPassword) {
// bcrypt hashes enteredPassword with the same salt, then compares
    return await bcrypt.compare(enteredPassword, this.password);
};
const User = mongoose.model("User", UserSchema);
export default User;