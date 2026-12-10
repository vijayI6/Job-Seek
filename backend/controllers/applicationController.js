import Application from "../models/Application.js";
import Job from "../models/Job.js";
import Student from "../models/Student.js";
import { isValidObjectId } from "../utils/helpers.js";

/**
 * Submit a new job application for a student.
 */
export const submitApplication = async (req, res) => {
    const { userId, jobId, title, company, location, salary, type } = req.body;

    if (!userId || !jobId || !title || !company || !location || !salary || !type) {
        return res.status(400).json({ error: "All fields are required" });
    }

    if (!isValidObjectId(userId) || !isValidObjectId(jobId)) {
        return res.status(400).json({ error: "Invalid userId or jobId" });
    }

    try {
        const existingApp = await Application.findOne({ userId, jobId });
        if (existingApp) {
            return res.status(400).json({
                error: `You have already applied for the ${title} position at ${company}!`,
            });
        }

        const appliedDate = new Date().toISOString().split("T")[0];
        const application = await Application.create({
            userId,
            jobId,
            title,
            company,
            location,
            salary,
            type,
            appliedDate,
        });

        res.status(201).json({
            message: "Successfully applied for the job",
            application: {
                ...application.toObject(),
                id: application._id.toString(),
            },
        });
    } catch (err) {
        console.error("Error submitting job application:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Check whether a student has already applied for a specific job.
 */
export const checkApplication = async (req, res) => {
    const { userId, jobId } = req.query;

    if (!userId || !jobId) {
        return res.status(400).json({ error: "userId and jobId are required" });
    }

    if (!isValidObjectId(userId) || !isValidObjectId(jobId)) {
        return res.status(200).json({ applied: false });
    }

    try {
        const exists = await Application.exists({ userId, jobId });
        res.status(200).json({ applied: Boolean(exists) });
    } catch (err) {
        console.error("Error checking job application status:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Fetch all applications across jobs posted by a specific recruiter.
 */
export const getRecruiterApplications = async (req, res) => {
    const { recruiterId } = req.params;

    if (!isValidObjectId(recruiterId)) {
        return res.status(200).json([]);
    }

    try {
        const recruiterJobs = await Job.find({ recruiterId }, "_id").lean();
        const jobIds = recruiterJobs.map((job) => job._id);

        if (jobIds.length === 0) {
            return res.status(200).json([]);
        }

        const applications = await Application.find({ jobId: { $in: jobIds } })
            .populate("userId", "name email")
            .sort({ createdAt: -1, _id: -1 })
            .lean();

        const validApplications = applications.filter((app) => app.userId);
        const applicantUserIds = [...new Set(validApplications.map((app) => app.userId._id))];

        const students = await Student.find(
            { userId: { $in: applicantUserIds } },
            "userId resumeName resumeData"
        ).lean();
        const studentMap = new Map(students.map((s) => [s.userId.toString(), s]));

        const formatted = validApplications.map((app) => {
            const student = studentMap.get(app.userId._id.toString());
            return {
                id: app._id.toString(),
                userId: app.userId._id.toString(),
                name: app.userId.name,
                email: app.userId.email,
                jobId: app.jobId.toString(),
                jobTitle: app.title,
                status: app.status,
                appliedDate: app.appliedDate,
                resumeName: student?.resumeName ?? null,
                resumeData: student?.resumeData ?? null,
            };
        });

        res.status(200).json(formatted);
    } catch (err) {
        console.error("Error fetching recruiter applications:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Fetch all applications submitted by a specific student.
 */
export const getStudentApplications = async (req, res) => {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
        return res.status(200).json([]);
    }

    try {
        const applications = await Application.find({ userId })
            .sort({ createdAt: -1, _id: -1 })
            .lean();

        const jobIds = [...new Set(applications.map((app) => app.jobId))];
        const existingJobs = await Job.find({ _id: { $in: jobIds } }, "_id").lean();
        const existingJobIds = new Set(existingJobs.map((job) => job._id.toString()));

        const formatted = applications.map((app) => {
            let status = app.status;
            if (!existingJobIds.has(app.jobId.toString())) {
                status =
                    app.status === "Shortlisted"
                        ? "Shortlisted, Further communication through mail"
                        : "Closed";
            }

            return {
                id: app.jobId.toString(),
                applicationId: app._id.toString(),
                title: app.title,
                company: app.company,
                location: app.location,
                salary: app.salary,
                type: app.type,
                appliedDate: app.appliedDate,
                status,
            };
        });

        res.status(200).json(formatted);
    } catch (err) {
        console.error("Error fetching user applications:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Delete a student's application by application ID.
 */
export const deleteApplication = async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
        return res.status(404).json({ error: "Application not found" });
    }

    try {
        const deleted = await Application.findByIdAndDelete(id).lean();
        if (!deleted) {
            return res.status(404).json({ error: "Application not found" });
        }

        res.status(200).json({
            message: "Application deleted successfully",
            application: {
                ...deleted,
                id: deleted._id.toString(),
            },
        });
    } catch (err) {
        console.error("Error deleting application:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Update an application's status (Shortlisted / Rejected).
 */
export const updateApplicationStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ error: "Status is required" });
    }

    if (!isValidObjectId(id)) {
        return res.status(404).json({ error: "Application not found" });
    }

    try {
        const updated = await Application.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        ).lean();

        if (!updated) {
            return res.status(404).json({ error: "Application not found" });
        }

        res.status(200).json({
            message: `Application status updated to ${status}`,
            application: {
                ...updated,
                id: updated._id.toString(),
            },
        });
    } catch (err) {
        console.error("Error updating application status:", err.message);
        res.status(500).json({ error: err.message });
    }
};
