import React, { useState, useEffect } from 'react';
import './Header.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);

    // Refresh user state whenever route changes
    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        } else {
            setUser(null);
        }
    }, [location]);

    const handleLogout = () => {
        localStorage.removeItem("user");
        setUser(null);
        navigate("/login");
    };

    const getHomeLink = () => {
        if (!user || !user.role) return "/";
        const role = user.role.toLowerCase();
        if (role === 'student') return "/student-home";
        if (role === 'recruiter') return "/recruiter-home";
        if (role === 'admin') return "/admin-home";
        return "/";
    };

    const userRole = user && user.role ? user.role.toLowerCase() : '';
    const hideHome = userRole === 'admin' || userRole === 'recruiter';

    const showHamburger = location.pathname === '/recruiter-home' || location.pathname === '/admin-home' || location.pathname === '/student-home';

    return (
        <div className="navbar">
            <div className="nav-left">
                {showHamburger && (
                    <button
                        onClick={() => window.dispatchEvent(new CustomEvent('toggle-sidebar'))}
                        className="hamburger-trigger"
                        aria-label="Open sidebar menu"
                    >
                        ☰
                    </button>
                )}
                <Link to={getHomeLink()} className="logo">
                    <span className="first-word">Job</span>Seek
                </Link>
            </div>
            <div className="nav-right">
                {!hideHome && (
                    <Link to={getHomeLink()} className="nav-link">Home</Link>
                )}
                {!user ? (
                    <>
                        <Link to="#" className="nav-link">Categories</Link>
                        <Link to="/find-jobs" className="nav-link">Find Jobs</Link>
                        <Link to="/login" className="nav-link">Log In</Link>
                    </>
                ) : (
                    <>
                        {userRole === 'student' && (
                            <>
                                <Link to="/find-jobs" className="nav-link">Find Jobs</Link>
                                <Link to="/student-home?tab=profile" className="nav-link">Profile</Link>
                            </>
                        )}
                        {userRole === 'recruiter' && (
                            <>
                                <Link to="/recruiter-home" className="nav-link" style={{ color: '#10b981' }}>Recruiter Panel</Link>
                                <Link to="/recruiter-home?tab=profile" className="nav-link">Profile</Link>
                            </>
                        )}
                        {userRole === 'admin' && (
                            <>
                                <Link to="/admin-home" className="nav-link" style={{ color: '#ef4444' }}>Admin Panel</Link>
                                <Link to="/admin-home?tab=profile" className="nav-link">Profile</Link>
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default Header;
