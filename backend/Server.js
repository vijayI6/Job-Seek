import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/connectDB.js";
import router from "./routes/index.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));


connectDB();

app.use("/api", router);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running.......`);
});