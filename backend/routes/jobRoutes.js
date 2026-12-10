import express from "express";
import {
    createJob,
    getActiveJobs,
    getRecruiterJobs,
    toggleJobStatus,
    deleteJob,
} from "../controllers/jobController.js";

const router = express.Router();

router.post("/", createJob);
router.get("/", getActiveJobs);
router.get("/recruiter/:recruiterId", getRecruiterJobs);
router.put("/:id/toggle-status", toggleJobStatus);
router.delete("/:id", deleteJob);

export default router;
