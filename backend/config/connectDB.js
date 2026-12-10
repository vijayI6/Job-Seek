import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/JobSeek";

    try {
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB Database Connected: ${conn.connection.host}`);
    } catch (err) {
        console.error(`MongoDB connection error: ${err.message}`);
    }
};

export default connectDB;
