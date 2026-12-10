import User from "../models/User.js";
import Student from "../models/Student.js";
import { isValidObjectId } from "../utils/helpers.js";

/**
 * Fetch a student's user info and extended profile details.
 */
export const getStudentProfile = async (req, res) => {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
        return res.status(404).json({ error: "User not found" });
    }

    try {
        const user = await User.findById(userId).lean();
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const student = await Student.findOne({ userId }).lean();

        res.status(200).json({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            photo: user.photo ?? null,
            phone: student?.phone ?? null,
            education: student?.education ?? null,
            skills: student?.skills ?? null,
            experience: student?.experience ?? null,
            resume_name: student?.resumeName ?? null,
            resume_size: student?.resumeSize ?? null,
            resume_date: student?.resumeDate ?? null,
            resume_data: student?.resumeData ?? null,
            certifications: student?.certifications ?? [],
            experiences: student?.experiences ?? [],
        });
    } catch (err) {
        console.error("Error fetching student profile:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Update or create a student's profile details and basic user info.
 */
export const updateStudentProfile = async (req, res) => {
    const { userId } = req.params;
    const {
        name,
        email,
        photo,
        phone,
        education,
        skills,
        experience,
        resume_name,
        resume_size,
        resume_date,
        resume_data,
        certifications,
        experiences,
    } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: "Name and email are required" });
    }

    if (!isValidObjectId(userId)) {
        return res.status(404).json({ error: "User not found" });
    }

    try {
        const emailConflict = await User.findOne({ email, _id: { $ne: userId } });
        if (emailConflict) {
            return res.status(400).json({ error: "Email address is already in use by another account" });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { name, email, photo: photo || null },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ error: "User not found" });
        }

        const updatedStudent = await Student.findOneAndUpdate(
            { userId },
            {
                userId,
                phone: phone || null,
                education: education || null,
                skills: skills || null,
                experience: experience || null,
                resumeName: resume_name || null,
                resumeSize: resume_size || null,
                resumeDate: resume_date || null,
                resumeData: resume_data || null,
                certifications: certifications || [],
                experiences: experiences || [],
            },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );

        res.status(200).json({
            message: "Student profile updated successfully",
            student: updatedStudent,
        });
    } catch (err) {
        console.error("Error updating student profile:", err.message);
        res.status(500).json({ error: err.message });
    }
};
