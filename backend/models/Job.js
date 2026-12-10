import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
    {
        recruiterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        company: {
            type: String,
            required: true,
        },
        location: {
            type: String,
            required: true,
        },
        salary: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
        },
        tags: {
            type: String,
            default: "",
        },
        logoLetter: {
            type: String,
            default: "J",
        },
        logoBg: {
            type: String,
            default: "#3b82f6",
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;
