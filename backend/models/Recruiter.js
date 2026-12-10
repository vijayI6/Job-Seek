import mongoose from "mongoose";

const recruiterSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        company: {
            type: String,
            default: "TCS",
        },
    },
    {
        timestamps: true,
    }
);

const Recruiter = mongoose.model("Recruiter", recruiterSchema);

export default Recruiter;
