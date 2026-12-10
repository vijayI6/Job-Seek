import express from "express";
import {
    submitApplication,
    checkApplication,
    getRecruiterApplications,
    getStudentApplications,
    deleteApplication,
    updateApplicationStatus,
} from "../controllers/applicationController.js";

const router = express.Router();

router.post("/", submitApplication);
router.get("/check", checkApplication);
router.get("/recruiter/:recruiterId", getRecruiterApplications);
router.get("/:userId", getStudentApplications);
router.delete("/:id", deleteApplication);
router.put("/:id/status", updateApplicationStatus);

export default router;
