import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Auth.css';

const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch("http://localhost:5000/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok && data.user && data.user.role) {
                const userRole = data.user.role.toLowerCase();
                alert(`successfully logined as ${userRole}`);
                localStorage.setItem("user", JSON.stringify(data.user));

                // Navigate to matched home page based on backend verified role
                if (userRole === 'student') {
                    navigate('/student-home');
                } else if (userRole === 'recruiter') {
                    navigate('/recruiter-home');
                } else if (userRole === 'admin') {
                    navigate('/admin-home');
                }
            } else {
                alert(`Login failed: ${data.error || "User data is missing"}`);
            }
        } catch (error) {
            console.error("Error during login:", error);
            alert("Failed to connect to the server. Please make sure the backend is running.");
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Welcome Back</h2>
                <p className="auth-subtitle">Log in to search and apply for jobs</p>
                <form className="auth-form" onSubmit={handleSubmit}>
                    
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="forgot-password">
                        <Link to="/forgotpassword" className="forgot-password-link">Forgot Password?</Link>
                    </div>

                    <button type="submit" className="auth-btn">Login</button>
                </form>

                <div className="auth-footer">
                    Don't have an account?
                    <Link to="/register">Register</Link>
                </div>
            </div>
        </div>
    );
};

export default Login;
