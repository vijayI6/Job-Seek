import User from "../models/User.js";
import Student from "../models/Student.js";
import Recruiter from "../models/Recruiter.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { isValidObjectId } from "../utils/helpers.js";

/**
 * List all users for the admin dashboard.
 */
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}, "name email role")
            .sort({ createdAt: -1, _id: -1 })
            .lean();

        res.status(200).json(
            users.map((u) => ({
                id: u._id.toString(),
                name: u.name,
                email: u.email,
                role: u.role,
            }))
        );
    } catch (err) {
        console.error("Error fetching users:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Fetch a single user's profile (including recruiter company if present).
 */
export const getUserById = async (req, res) => {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
        return res.status(404).json({ error: "User not found" });
    }

    try {
        const user = await User.findById(userId, "name email role photo").lean();
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const recruiter = await Recruiter.findOne({ userId }, "company").lean();

        res.status(200).json({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            photo: user.photo ?? null,
            company: recruiter?.company ?? null,
        });
    } catch (err) {
        console.error("Error fetching user:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Update recruiter or admin profile and propagate company changes to posted jobs.
 */
export const updateUserProfile = async (req, res) => {
    const { userId } = req.params;
    const { name, email, photo, company } = req.body;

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

        const userResponse = {
            id: updatedUser._id.toString(),
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            photo: updatedUser.photo,
        };

        if (updatedUser.role && updatedUser.role.toLowerCase() === "recruiter") {
            const recruiter = await Recruiter.findOneAndUpdate(
                { userId },
                { userId, company: company || "Shnoor International LLC" },
                { new: true, upsert: true, setDefaultsOnInsert: true }
            );
            userResponse.company = recruiter.company;

            if (company) {
                await Job.updateMany({ recruiterId: userId }, { company });
            }
        }

        res.status(200).json({
            message: "Profile updated successfully",
            user: userResponse,
        });
    } catch (err) {
        console.error("Error updating user profile:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Delete a user and cascade-delete associated profiles, jobs, and applications.
 */
export const deleteUser = async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
        return res.status(400).json({ error: "Invalid user ID" });
    }

    try {
        const recruiterJobs = await Job.find({ recruiterId: id }, "_id").lean();
        const recruiterJobIds = recruiterJobs.map((job) => job._id);

        if (recruiterJobIds.length > 0) {
            await Application.deleteMany({ jobId: { $in: recruiterJobIds } });
            await Job.deleteMany({ recruiterId: id });
        }

        await Application.deleteMany({ userId: id });
        await Student.deleteOne({ userId: id });
        await Recruiter.deleteOne({ userId: id });
        await User.findByIdAndDelete(id);

        res.status(200).json({ message: "User deleted successfully" });
    } catch (err) {
        console.error("Error deleting user:", err.message);
        res.status(500).json({ error: err.message });
    }
};
