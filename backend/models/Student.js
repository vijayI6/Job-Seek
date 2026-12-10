import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },
        phone: {
            type: String,
            default: null,
        },
        education: {
            type: String,
            default: null,
        },
        skills: {
            type: String,
            default: null,
        },
        experience: {
            type: String,
            default: null,
        },
        resumeName: {
            type: String,
            default: null,
        },
        resumeSize: {
            type: String,
            default: null,
        },
        resumeDate: {
            type: String,
            default: null,
        },
        resumeData: {
            type: String,
            default: null,
        },
        certifications: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },
        experiences: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
