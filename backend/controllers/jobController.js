import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { getApplicationCountMap, isValidObjectId } from "../utils/helpers.js";

const LOGO_COLORS = [
    "#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6",
    "#ef4444", "#06b6d4", "#14b8a6", "#6366f1", "#f97316",
    "#22c55e", "#a855f7", "#dc2626", "#0ea5e9",
];

/**
 * Create a new job posting.
 */
export const createJob = async (req, res) => {
    const { recruiterId, title, company, location, salary, type, tags } = req.body;

    if (!recruiterId || !title || !company || !location || !salary || !type) {
        return res.status(400).json({ error: "All required fields must be filled" });
    }

    if (!isValidObjectId(recruiterId)) {
        return res.status(400).json({ error: "Invalid recruiterId" });
    }

    try {
        const logoLetter = company.charAt(0).toUpperCase();
        const logoBg = LOGO_COLORS[Math.floor(Math.random() * LOGO_COLORS.length)];

        const job = await Job.create({
            recruiterId,
            title,
            company,
            location,
            salary,
            type,
            tags: tags || "",
            logoLetter,
            logoBg,
        });

        res.status(201).json({
            message: "Job posted successfully",
            job: {
                ...job.toObject(),
                id: job._id.toString(),
            },
        });
    } catch (err) {
        console.error("Error posting job:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Get all active job postings with application counts.
 */
export const getActiveJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ isActive: true })
            .sort({ createdAt: -1, _id: -1 })
            .lean();

        const countMap = await getApplicationCountMap(jobs.map((j) => j._id));

        const formattedJobs = jobs.map((job) => ({
            id: job._id.toString(),
            recruiterId: job.recruiterId.toString(),
            title: job.title,
            company: job.company,
            location: job.location,
            salary: job.salary,
            type: job.type,
            tags: job.tags
                ? job.tags.split(",").map((t) => t.trim()).filter(Boolean)
                : [],
            logoLetter: job.logoLetter,
            logoBg: job.logoBg,
            createdAt: job.createdAt,
            appliedCount: countMap.get(job._id.toString()) || 0,
        }));

        res.status(200).json(formattedJobs);
    } catch (err) {
        console.error("Error fetching jobs:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Get all job postings created by a specific recruiter.
 */
export const getRecruiterJobs = async (req, res) => {
    const { recruiterId } = req.params;

    if (!isValidObjectId(recruiterId)) {
        return res.status(200).json([]);
    }

    try {
        const jobs = await Job.find({ recruiterId })
            .sort({ createdAt: -1, _id: -1 })
            .lean();

        const countMap = await getApplicationCountMap(jobs.map((j) => j._id));

        const formattedJobs = jobs.map((job) => ({
            id: job._id.toString(),
            recruiterId: job.recruiterId.toString(),
            title: job.title,
            company: job.company,
            location: job.location,
            salary: job.salary,
            type: job.type,
            tags: job.tags,
            logoLetter: job.logoLetter,
            logoBg: job.logoBg,
            isActive: job.isActive,
            createdAt: job.createdAt,
            appliedCount: countMap.get(job._id.toString()) || 0,
        }));

        res.status(200).json(formattedJobs);
    } catch (err) {
        console.error("Error fetching recruiter jobs:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Toggle active/closed status of a job posting.
 */
export const toggleJobStatus = async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
        return res.status(404).json({ error: "Job not found" });
    }

    try {
        const job = await Job.findById(id);
        if (!job) {
            return res.status(404).json({ error: "Job not found" });
        }

        job.isActive = !job.isActive;
        await job.save();

        res.status(200).json({
            message: "Job status toggled successfully",
            job: {
                ...job.toObject(),
                id: job._id.toString(),
            },
        });
    } catch (err) {
        console.error("Error toggling job status:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Delete a job posting and prune rejected applications for it.
 */
export const deleteJob = async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
        return res.status(404).json({ error: "Job not found" });
    }

    try {
        await Application.deleteMany({ jobId: id, status: "Rejected" });

        const deletedJob = await Job.findByIdAndDelete(id).lean();
        if (!deletedJob) {
            return res.status(404).json({ error: "Job not found" });
        }

        res.status(200).json({
            message: "Job deleted successfully",
            job: {
                ...deletedJob,
                id: deletedJob._id.toString(),
            },
        });
    } catch (err) {
        console.error("Error deleting job:", err.message);
        res.status(500).json({ error: err.message });
    }
};
