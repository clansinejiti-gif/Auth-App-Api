import mongoose from "mongoose";
const connectDB = async () => {
    try {
// mongoose.connect() returns a Promise — we await it
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
// Exit process with failure code — no point running without a DB
        process.exit(1);
    }
};
export default connectDB;