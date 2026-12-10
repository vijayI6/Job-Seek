import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import './Dashboard.css';

const MOCK_JOBS = [
    {
        id: 1,
        title: "Software Engineer",
        company: "Shnoor International LLC",
        location: "Remote / Oman",
        salary: "₹18 - ₹24 LPA",
        type: "Full-time",
        tags: ["MERN", "JavaScript", "Tailwind", "PostgresSQL", "AWS"],
        logoLetter: "S",
        logoBg: "#3b82f6"
    },
    {
        id: 2,
        title: "Software Development Engineer II",
        company: "InnovateLabs",
        location: "Hyderabad, India",
        salary: "₹9 - ₹14 LPA",
        type: "Full-time",
        tags: ["Node.js", "Express", "MongoDB", "Python"],
        logoLetter: "I",
        logoBg: "#10b981"
    },
    {
        id: 3,
        title: "UI/UX Designer",
        company: "Creative Studio",
        location: "Remote",
        salary: "₹8 - ₹10 LPA",
        type: "Contract",
        tags: ["Figma", "UI Design", "Prototyping", "HTML, CSS", "React", "Taiwind CSS"],
        logoLetter: "C",
        logoBg: "#f59e0b"
    },
    {
        id: 4,
        title: "Data Analyst",
        company: "TCS",
        location: "Mumbai, India",
        salary: "₹3.5 - ₹7 LPA",
        type: "Full-time",
        tags: ["Python", "SQL", "Tableau", "Numpy", "Pandas", "PowerBI"],
        logoLetter: "T",
        logoBg: "#ec4899"
    },
    {
        id: 5,
        title: "DevOps Engineer",
        company: "CloudFlow",
        location: "Remote / Pune",
        salary: "₹16 - ₹22 LPA",
        type: "Full-time",
        tags: ["AWS", "Docker", "Kubernetes", "Python", "GoLang", "Flask", "Django"],
        logoLetter: "C",
        logoBg: "#8b5cf6"
    },
    {
        id: 6,
        title: "Backend Developer (Node.js)",
        company: "Apex Tech",
        location: "Chennai, India",
        salary: "₹10 - ₹15 LPA",
        type: "Full-time",
        tags: ["JavaScript", "Node.js", "Express.js", "MySQL", "AWS", "GoLang"],
        logoLetter: "A",
        logoBg: "#ef4444"
    },
    {
        id: 7,
        title: "Frontend Developer",
        company: "TechNova Solutions",
        location: "Bangalore, India",
        salary: "₹8 - ₹12 LPA",
        type: "Full-time",
        tags: ["React", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
        logoLetter: "T",
        logoBg: "#06b6d4"
    },
    {
        id: 8,
        title: "Full Stack Developer",
        company: "CodeCraft Technologies",
        location: "Remote",
        salary: "₹12 - ₹18 LPA",
        type: "Full-time",
        tags: ["React", "Node.js", "Express.js", "MongoDB", "AWS"],
        logoLetter: "C",
        logoBg: "#14b8a6"
    },
    {
        id: 9,
        title: "Python Developer",
        company: "DataSphere",
        location: "Hyderabad, India",
        salary: "₹7 - ₹11 LPA",
        type: "Full-time",
        tags: ["Python", "Django", "Flask", "PostgreSQL", "REST API"],
        logoLetter: "D",
        logoBg: "#6366f1"
    },
    {
        id: 10,
        title: "Cloud Engineer",
        company: "SkyNet Cloud",
        location: "Remote / Bengaluru",
        salary: "₹14 - ₹20 LPA",
        type: "Full-time",
        tags: ["AWS", "Linux", "Docker", "Terraform", "Kubernetes"],
        logoLetter: "S",
        logoBg: "#f97316"
    },
    {
        id: 11,
        title: "Machine Learning Engineer",
        company: "AI Vision Labs",
        location: "Pune, India",
        salary: "₹6 - ₹9 LPA",
        type: "Internship",
        tags: ["Python", "TensorFlow", "Scikit-learn", "Pandas", "Numpy"],
        logoLetter: "A",
        logoBg: "#22c55e"
    },
    {
        id: 13,
        title: "Mobile App Developer",
        company: "AppWorks",
        location: "Remote / Hyderabad",
        salary: "₹5 - ₹9 LPA",
        type: "Part-time",
        tags: ["React Native", "JavaScript", "Firebase", "Redux", "Android"],
        logoLetter: "A",
        logoBg: "#3b82f6"
    },
    {
        id: 14,
        title: "Database Administrator",
        company: "SecureData Systems",
        location: "Mumbai, India",
        salary: "₹3 - ₹6 LPA",
        type: "Part-time",
        tags: ["PostgreSQL", "MySQL", "Database Tuning", "Backup", "SQL"],
        logoLetter: "S",
        logoBg: "#a855f7"
    },
    {
        id: 15,
        title: "Cyber Security Analyst",
        company: "CyberShield",
        location: "Remote",
        salary: "₹6 - ₹10 LPA",
        type: "Internship",
        tags: ["Network Security", "SIEM", "Penetration Testing", "Linux"],
        logoLetter: "C",
        logoBg: "#dc2626"
    },
    {
        id: 16,
        title: "Software Engineer Intern",
        company: "NextGen Technologies",
        location: "Vijayawada, India",
        salary: "₹4 - ₹6 LPA",
        type: "Internship",
        tags: ["React", "Node.js", "JavaScript", "Git", "PostgreSQL"],
        logoLetter: "N",
        logoBg: "#0ea5e9"
    }
];

const FindJobs = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [locationFilter, setLocationFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('All');
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        let loggedInUser = null;
        if (storedUser) {
            try {
                loggedInUser = JSON.parse(storedUser);
                setUser(loggedInUser);
            } catch (e) {
                console.error("Failed to parse user session", e);
            }
        }

        if (loggedInUser) {
            // Logged in: fetch live available jobs from database
            const fetchJobs = async () => {
                try {
                    const response = await fetch("http://localhost:5000/api/jobs");
                    if (response.ok) {
                        const data = await response.json();
                        setJobs(data);
                        setFilteredJobs(data);
                    }
                } catch (err) {
                    console.error("Error fetching jobs:", err);
                }
            };
            fetchJobs();

            if (loggedInUser.role && loggedInUser.role.toLowerCase() === 'student') {
                // Fetch student applications from database
                const fetchAppliedJobs = async () => {
                    try {
                        const response = await fetch(`http://localhost:5000/api/applications/${loggedInUser.id}`);
                        if (response.ok) {
                            const data = await response.json();
                            setAppliedJobs(data);
                        }
                    } catch (err) {
                        console.error("Error fetching applied jobs:", err);
                    }
                };
                fetchAppliedJobs();
            }
        } else {
            // Not logged in: show mock jobs (same as public landing page)
            setJobs(MOCK_JOBS);
            setFilteredJobs(MOCK_JOBS);
        }

        const handleToggle = () => {
            setIsMenuOpen(prev => !prev);
        };
        window.addEventListener('toggle-sidebar', handleToggle);
        return () => {
            window.removeEventListener('toggle-sidebar', handleToggle);
        };
    }, []);

    // Filter logic
    const handleSearch = (e) => {
        if (e) e.preventDefault();

        let filtered = jobs;

        if (searchTerm.trim() !== '') {
            const query = searchTerm.toLowerCase();
            filtered = filtered.filter(job =>
                job.title.toLowerCase().includes(query) ||
                job.company.toLowerCase().includes(query) ||
                (job.tags && (typeof job.tags === 'string'
                  ? job.tags.toLowerCase().includes(query)
                  : job.tags.some(tag => tag.toLowerCase().includes(query))))
            );
        }

        if (locationFilter.trim() !== '') {
            const loc = locationFilter.toLowerCase();
            filtered = filtered.filter(job => job.location.toLowerCase().includes(loc));
        }

        if (typeFilter !== 'All') {
            filtered = filtered.filter(job => job.type.toLowerCase() === typeFilter.toLowerCase());
        }

        setFilteredJobs(filtered);
    };

    // Run search on state changes for filter inputs for dynamic responsiveness
    useEffect(() => {
        handleSearch();
    }, [searchTerm, locationFilter, typeFilter, jobs]);

    const handleApply = async (job) => {
        if (!user) {
            alert("Please login as a student to apply for jobs!");
            navigate('/login');
            return;
        }
        if (user.role && user.role.toLowerCase() !== 'student') {
            alert("Only registered students can apply for jobs.");
            return;
        }

        if (appliedJobs.some(app => app.id === job.id)) {
            alert(`You have already applied for the ${job.title} position at ${job.company}!`);
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/api/applications", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    userId: user.id,
                    jobId: job.id,
                    title: job.title,
                    company: job.company,
                    location: job.location,
                    salary: job.salary,
                    type: job.type
                }),
            });

            const data = await response.json();

            if (response.ok) {
                alert(`Successfully applied for the ${job.title} position at ${job.company}!`);

                // Refresh list of applied jobs
                const fetchResponse = await fetch(`http://localhost:5000/api/applications/${user.id}`);
                if (fetchResponse.ok) {
                    const appData = await fetchResponse.json();
                    setAppliedJobs(appData);
                }
            } else {
                alert(data.error || "Application failed");
            }
        } catch (error) {
            console.error("Error during application:", error);
            alert("Failed to submit application. Please try again.");
        }
    };

    return (
        <div className={"home-container" + (user ? " has-sidebar" : "")}>
            <div className="hero-section">
                <h1 className="hero-title">Find Your Next Dream Job</h1>
                <p className="hero-subtitle">Search through available job listings and jumpstart your career</p>

                <div className="search-bar-container" style={{ marginBottom: '2rem' }}>
                    <form className="search-form" onSubmit={handleSearch}>
                        <div className="search-input-group">
                            <input
                                type="text"
                                placeholder="Enter skills / designations / companies"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="search-separator"></div>

                        <div className="search-select-group">
                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                            >
                                <option value="All">All Job Types</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Part-time">Part-time</option>
                                <option value="Contract">Contract</option>
                                <option value="Internship">Internship</option>
                            </select>
                        </div>

                        <div className="search-separator"></div>

                        <div className="search-input-group">
                            <input
                                type="text"
                                placeholder="Enter location"
                                value={locationFilter}
                                onChange={(e) => setLocationFilter(e.target.value)}
                            />
                        </div>

                        <button type="submit" className="search-btn">
                            <b>Search</b>
                        </button>
                    </form>
                </div>
            </div>

            <div className="featured-jobs-section" style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 className="section-title" style={{ marginBottom: 0 }}>Available Jobs ({filteredJobs.length})</h2>
                </div>
                {filteredJobs.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: '#f3f4f6', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                        <h3 style={{ color: '#0b0f19', marginBottom: '0.5rem' }}>No Jobs Found</h3>
                        <p style={{ color: '#64748b' }}>Try adjusting your search terms or filters to find matching roles.</p>
                    </div>
                ) : (
                    <div className="jobs-container">
                        {filteredJobs.map((job) => (
                            <div key={job.id} className="job-card">
                                <div className="job-card-header">
                                    <div className="company-logo" style={{ backgroundColor: job.logoBg || '#3b82f6' }}>
                                        {job.logoLetter || 'J'}
                                    </div>
                                    <div className="job-meta-title">
                                        <h3 className="job-title">{job.title}</h3>
                                        <p className="company-name">{job.company}</p>
                                    </div>
                                </div>

                                <div className="job-details">
                                    <div className="detail-item">
                                        <span>📍 {job.location}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span>💰 {job.salary}</span>
                                    </div>

                                    <div className="detail-item">
                                        <span className="job-type-tag">💼 {job.type}</span>
                                    </div>
                                </div>

                                <div className="job-tags">
                                    {(Array.isArray(job.tags) ? job.tags : []).map((tag, i) => (
                                        <span key={i} className="job-tag">{tag}</span>
                                    ))}
                                </div>

                                <button onClick={() => handleApply(job)} className="job-apply-btn">Apply Now</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {user && (
                <div
                    className={`admin-sidebar-overlay ${isMenuOpen ? 'open' : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                >
                    <div
                        className="admin-sidebar"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div>
                            <div className="sidebar-header">
                                <button
                                    onClick={() => setIsMenuOpen(false)}
                                    className="sidebar-close-btn"
                                    aria-label="Close sidebar menu"
                                >
                                    ✕
                                </button>
                            </div>

                            {user.role?.toLowerCase() === 'student' && (
                                <div className="sidebar-links">
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/student-home'); }}
                                        className="sidebar-link"
                                    >
                                        Home
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/find-jobs'); }}
                                        className="sidebar-link active"
                                    >
                                        Find Jobs
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/student-home?tab=profile'); }}
                                        className="sidebar-link"
                                    >
                                        My Profile
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/student-home?tab=experience'); }}
                                        className="sidebar-link"
                                    >
                                        My Experience
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/student-home?tab=applications'); }}
                                        className="sidebar-link"
                                    >
                                        My Applications
                                    </button>
                                </div>
                            )}

                            {user.role?.toLowerCase() === 'recruiter' && (
                                <div className="sidebar-links">
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/recruiter-home'); }}
                                        className="sidebar-link"
                                    >
                                        Dashboard Overview
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/recruiter-home?tab=post-job'); }}
                                        className="sidebar-link"
                                    >
                                        Post a Job
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/recruiter-home?tab=applicants'); }}
                                        className="sidebar-link"
                                    >
                                        Manage Applications
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/recruiter-home?tab=profile'); }}
                                        className="sidebar-link"
                                    >
                                        Recruiter Profile
                                    </button>
                                </div>
                            )}

                            {user.role?.toLowerCase() === 'admin' && (
                                <div className="sidebar-links">
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/admin-home'); }}
                                        className="sidebar-link"
                                    >
                                        Dashboard Home
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/admin-home?tab=users'); }}
                                        className="sidebar-link"
                                    >
                                        Manage Users
                                    </button>
                                    <button
                                        onClick={() => { setIsMenuOpen(false); navigate('/admin-home?tab=profile'); }}
                                        className="sidebar-link"
                                    >
                                        Admin Profile
                                    </button>
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '1rem', width: '100%', textAlign: 'left' }}>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    backgroundColor: '#e0f2fe',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    overflow: 'hidden'
                                }}>
                                    {user && user.photo ? (
                                        <img src={user.photo} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <span style={{ color: '#0369a1', fontWeight: '700', fontSize: '1.1rem' }}>
                                            {user && user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                        </span>
                                    )}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                                    <div style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {user ? user.name : 'User'}
                                    </div>
                                    <div style={{ color: '#9ca3af', fontSize: '0.85rem', fontWeight: '400', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {user ? user.email : ''}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    localStorage.removeItem("user");
                                    navigate('/login');
                                }}
                                className="sidebar-logout-btn"
                                style={{ marginTop: 0, width: '100%' }}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FindJobs;
