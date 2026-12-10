import express from "express";
import {
    getAllUsers,
    getUserById,
    updateUserProfile,
    deleteUser,
} from "../controllers/userController.js";

const router = express.Router();

router.get("/", getAllUsers);
router.get("/:userId", getUserById);
router.put("/:userId/profile", updateUserProfile);
router.delete("/:id", deleteUser);

export default router;
