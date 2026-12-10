import crypto from "crypto";
import nodemailer from "nodemailer";
import User from "../models/User.js";

const detectRoleFromEmail = (email) => {
    const lowerEmail = email.toLowerCase();
    if (lowerEmail.includes("admin")) return "admin";
    if (lowerEmail.includes("recruiter") || lowerEmail.includes("hr")) return "recruiter";
    return "student";
};

const formatAuthUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    photo: user.photo,
});

/**
 * Register a new user account.
 */
export const register = async (req, res) => {
    const { name, email, password, role } = req.body;
    const detectedRole = role || (email ? detectRoleFromEmail(email) : null);

    if (!name || !email || !password || !detectedRole) {
        return res.status(400).json({ error: "All fields are required" });
    }

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "Email address is already registered" });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: detectedRole,
        });

        res.status(201).json({
            message: "User registered successfully",
            user: formatAuthUser(user),
        });
    } catch (err) {
        console.error("Error in registration:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Authenticate a user by email and password.
 */
export const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "All fields are required" });
    }

    try {
        const user = await User.findOne({ email, password });

        if (!user) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        res.status(200).json({
            message: `successfully logined as ${user.role}`,
            user: formatAuthUser(user),
        });
    } catch (err) {
        console.error("Error in login:", err.message);
        res.status(500).json({ error: err.message });
    }
};

/**
 * Generate a password reset token and dispatch reset email when SMTP is configured.
 */
export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ error: "Email is required" });
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ error: "No account detected under this email" });
        }

        const token = crypto.randomBytes(32).toString("hex");
        user.resetToken = token;
        user.resetTokenCreatedAt = new Date();
        user.resetTokenExpires = new Date(Date.now() + 3600000);
        await user.save();

        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        const resetLink = `${frontendUrl}/reset-password?token=${token}`;

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            const transporter = nodemailer.createTransport({
                host: process.env.EMAIL_HOST || "smtp.gmail.com",
                port: parseInt(process.env.EMAIL_PORT || "587", 10),
                secure: process.env.EMAIL_SECURE === "true",
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS.replace(/\s+/g, ""),
                },
            });

            await transporter.sendMail({
                from: `"JobSeek Support" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: "Password Reset Request",
                html: `
                    <div style="font-family: sans-serif; padding: 20px; color: #333;">
                        <h2>Password Reset Request</h2>
                        <p>You requested to reset your password for JobSeek. Click the Button below to set a new password:</p>
                        <p style="margin: 20px 0;">
                            <a href="${resetLink}" style="background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
                        </p>
                        <p>If you did not request this, you can safely ignore this email.</p>
                    </div>
                `,
            });
        }

        res.status(200).json({ message: "Password reset link sent to your email!" });
    } catch (err) {
        console.error("Error in forgot-password route:", err.message);
        res.status(500).json({ error: "An error occurred while processing your request" });
    }
};

/**
 * Verify a password reset token and update the user's password.
 */
export const resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
        return res.status(400).json({ error: "Token and new password are required" });
    }

    try {
        const user = await User.findOne({
            resetToken: token,
            resetTokenExpires: { $gt: new Date() },
        });

        if (!user) {
            return res.status(400).json({ error: "Invalid or expired password reset token" });
        }

        user.password = newPassword;
        user.resetToken = null;
        await user.save();

        res.status(200).json({ message: "Password updated successfully!" });
    } catch (err) {
        console.error("Error in reset-password route:", err.message);
        res.status(500).json({ error: "An error occurred while resetting your password" });
    }
};
