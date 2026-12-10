import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Home.css';
import './Dashboard.css';
import shnoor from "../assets/shnoor.png";
import tcs from "../assets/Tcs.jpg";
import apxor from "../assets/apxor.jpg";
import tech_mahindra from "../assets/Tech Mahindra.png";
import capgemini from "../assets/Capgemini.png";
import wipro from "../assets/Wipro.png";
import creditmantri from "../assets/creditmantri.png";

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
    }
];

const CATEGORIES = [
    { name: "Remote", icon: "🌐" },
    { name: "Full Time", icon: "💼" },
    { name: "Internship", icon: "🎓" },
    { name: "Project Management", icon: "📈" },
    { name: "Data Science", icon: "📊" },
    { name: "MNC", icon: "🏢" },
    { name: "Startup", icon: "🚀" },
    { name: "Software & IT", icon: "💻" }
];

const INTERVIEW_QUESTIONS = [
    { id: 1, company: "Shnoor International LLC", interviews: "1.7K+ Interviews", logo: shnoor },
    { id: 2, company: "Capgemini", interviews: "1.6K+ Interviews", logo: capgemini },
    { id: 3, company: "Apxor", interviews: "816 Interviews", logo: apxor }
];

const StudentHome = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        photo: null,
        phone: '+91 98765 43210',
        education: 'B.Tech in Computer Science',
        skills: 'React, Node.js, JavaScript, CSS, HTML',
        experience: 'Fresher',
        resume: null,
        certifications: [],
        experiences: []
    });
    const [showCertForm, setShowCertForm] = useState(false);
    const [newCert, setNewCert] = useState({ name: '', issuer: '', year: '' });
    const [showExpForm, setShowExpForm] = useState(false);
    const [newExp, setNewExp] = useState({ title: '', company: '', duration: '', description: '' });
    const [dragActive, setDragActive] = useState(false);
    const [resumeError, setResumeError] = useState('');
    const [appliedJobs, setAppliedJobs] = useState([]);
    const [jobs, setJobs] = useState([]);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    const saveProfileToBackend = async (updatedProfile) => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) return false;
        try {
            const parsedUser = JSON.parse(storedUser);
            const response = await fetch(`http://localhost:5000/api/students/${parsedUser.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: updatedProfile.name,
                    email: updatedProfile.email,
                    photo: updatedProfile.photo || null,
                    phone: updatedProfile.phone,
                    education: updatedProfile.education,
                    skills: updatedProfile.skills,
                    experience: updatedProfile.experience,
                    resume_name: updatedProfile.resume?.name || null,
                    resume_size: updatedProfile.resume?.size || null,
                    resume_date: updatedProfile.resume?.date || null,
                    resume_data: updatedProfile.resume?.data || null,
                    certifications: updatedProfile.certifications || [],
                    experiences: updatedProfile.experiences || []
                })
            });
            if (response.ok) {
                const updatedUser = {
                    ...parsedUser,
                    name: updatedProfile.name,
                    email: updatedProfile.email,
                    photo: updatedProfile.photo || null
                };
                localStorage.setItem("user", JSON.stringify(updatedUser));
                setUser(updatedUser);
                return true;
            } else {
                const errData = await response.json();
                alert(`Error saving profile: ${errData.error || response.statusText}`);
                return false;
            }
        } catch (err) {
            console.error("Error saving profile to database:", err);
            alert("Error saving profile to database.");
            return false;
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert("File size must be less than 2MB");
                return;
            }
            const reader = new FileReader();      // photo into base64
            reader.onloadend = async () => {
                const updatedProfile = {
                    ...profile,
                    photo: reader.result
                };
                setProfile(updatedProfile);
                const success = await saveProfileToBackend(updatedProfile);
                if (success) {
                    alert("Profile picture uploaded successfully!");
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemovePhoto = async () => {
        const updatedProfile = {
            ...profile,
            photo: null
        };
        setProfile(updatedProfile);
        const success = await saveProfileToBackend(updatedProfile);
        if (success) {
            alert("Profile picture removed successfully!");
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    const processFile = (file) => {
        setResumeError('');
        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        const validExtensions = ['.pdf', '.doc', '.docx'];
        const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

        if (!validTypes.includes(file.type) && !validExtensions.includes(fileExtension)) {
            setResumeError("Only PDF and Word documents (.pdf, .doc, .docx) are allowed.");
            return;
        }

        // Limit size to 2MB (2 * 1024 * 1024 bytes)
        if (file.size > 2 * 1024 * 1024) {
            setResumeError("File size is too large. Max size is 2MB.");
            return;
        }

        const reader = new FileReader();   // resume into base64
        reader.onload = (event) => {
            const formattedSize = file.size < 1024 * 1024
                ? `${Math.round(file.size / 1024)} KB`
                : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

            const newResume = {
                name: file.name,
                size: formattedSize,
                date: new Date().toISOString().split('T')[0],
                data: event.target.result
            };

            const updatedProfile = {
                ...profile,
                resume: newResume
            };
            setProfile(updatedProfile);
            saveProfileToBackend(updatedProfile);
        };
        reader.onerror = () => {
            setResumeError("Error reading file. Please try again.");
        };
        reader.readAsDataURL(file);
    };

    const handleDeleteResume = () => {
        const updatedProfile = {
            ...profile,
            resume: null
        };
        setProfile(updatedProfile);
        saveProfileToBackend(updatedProfile);
    };

    const handleDownloadResume = () => {
        if (!profile.resume || !profile.resume.data) return;

        const link = document.createElement("a");
        link.href = profile.resume.data;
        link.download = profile.resume.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleAddCertification = (e) => {
        e.preventDefault();
        if (!newCert.name.trim() || !newCert.issuer.trim() || !newCert.year.trim()) return;

        const updatedCerts = [...(profile.certifications || []), { ...newCert, id: Date.now() }];
        const updatedProfile = {
            ...profile,
            certifications: updatedCerts
        };
        setProfile(updatedProfile);
        saveProfileToBackend(updatedProfile);

        setNewCert({ name: '', issuer: '', year: '' });
        setShowCertForm(false);
    };

    const handleDeleteCertification = (id) => {
        const updatedCerts = (profile.certifications || []).filter(cert => cert.id !== id);
        const updatedProfile = {
            ...profile,
            certifications: updatedCerts
        };
        setProfile(updatedProfile);
        saveProfileToBackend(updatedProfile);
    };

    const handleAddExperience = (e) => {
        e.preventDefault();
        if (!newExp.title.trim() || !newExp.company.trim() || !newExp.duration.trim()) return;

        const updatedExps = [...(profile.experiences || []), { ...newExp, id: Date.now() }];
        const updatedProfile = {
            ...profile,
            experiences: updatedExps
        };
        setProfile(updatedProfile);
        saveProfileToBackend(updatedProfile);

        setNewExp({ title: '', company: '', duration: '', description: '' });
        setShowExpForm(false);
    };

    const handleDeleteExperience = (id) => {
        const updatedExps = (profile.experiences || []).filter(exp => exp.id !== id);
        const updatedProfile = {
            ...profile,
            experiences: updatedExps
        };
        setProfile(updatedProfile);
        saveProfileToBackend(updatedProfile);
    };

    const loadAppliedJobs = async (userId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/applications/${userId}`);
            if (response.ok) {
                const data = await response.json();
                setAppliedJobs(data);
            }
        } catch (err) {
            console.error("Error fetching applied jobs:", err);
        }
    };

    const handleDeleteApplication = async (applicationId) => {
        if (!window.confirm("Are you sure you want to delete this application? This action cannot be undone.")) {
            return;
        }
        try {
            const response = await fetch(`http://localhost:5000/api/applications/${applicationId}`, {
                method: "DELETE"
            });

            if (response.ok) {
                alert("Application deleted successfully!");
                if (user) {
                    loadAppliedJobs(user.id);
                } else {
                    const storedUser = localStorage.getItem("user");
                    if (storedUser) {
                        loadAppliedJobs(JSON.parse(storedUser).id);
                    }
                }
            } else {
                const data = await response.json();
                alert(data.error || "Failed to delete application");
            }
        } catch (err) {
            console.error("Error deleting application:", err);
            alert("Failed to delete application.");
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                if (parsedUser.role && parsedUser.role.toLowerCase() !== 'student') {
                    navigate(`/${parsedUser.role.toLowerCase()}-home`);
                    return;
                }
                setUser(parsedUser);

                // Fetch student profile from database
                const fetchProfile = async () => {
                    try {
                        const response = await fetch(`http://localhost:5000/api/students/${parsedUser.id}`);
                        if (response.ok) {
                            const data = await response.json();
                            setProfile({
                                name: data.name || parsedUser.name,
                                email: data.email || parsedUser.email,
                                photo: data.photo || null,
                                phone: data.phone || '',
                                education: data.education || '',
                                skills: data.skills || '',
                                experience: data.experience || 'Fresher',
                                resume: data.resume_name ? {
                                    name: data.resume_name,
                                    size: data.resume_size,
                                    date: data.resume_date,
                                    data: data.resume_data
                                } : null,
                                certifications: data.certifications || [],
                                experiences: data.experiences || []
                            });
                            // sync local storage user if needed
                            if (data.photo !== parsedUser.photo || data.name !== parsedUser.name || data.email !== parsedUser.email) {
                                const syncedUser = {
                                    ...parsedUser,
                                    name: data.name || parsedUser.name,
                                    email: data.email || parsedUser.email,
                                    photo: data.photo || null
                                };
                                localStorage.setItem("user", JSON.stringify(syncedUser));
                                setUser(syncedUser);
                            }
                        } else {
                            // Fallback to default user information if fetch fails
                            setProfile(prev => ({
                                ...prev,
                                name: parsedUser.name,
                                email: parsedUser.email
                            }));
                        }
                    } catch (err) {
                        console.error("Error fetching profile from backend:", err);
                        setProfile(prev => ({
                            ...prev,
                            name: parsedUser.name,
                            email: parsedUser.email
                        }));
                    }
                };
                fetchProfile();

                // Fetch applied jobs from database
                loadAppliedJobs(parsedUser.id);

                const fetchJobs = async () => {
                    try {
                        const response = await fetch("http://localhost:5000/api/jobs");
                        if (response.ok) {
                            const data = await response.json();
                            setJobs(data);
                        }
                    } catch (err) {
                        console.error("Error fetching jobs:", err);
                    }
                };
                fetchJobs();
            } catch (e) {
                console.error("Failed to parse user session", e);
                localStorage.removeItem("user");
                navigate('/login');
            }
        } else {
            navigate('/login');
        }
    }, [navigate]);

    useEffect(() => {
        const handleToggle = () => {
            setIsMenuOpen(prev => !prev);
        };
        window.addEventListener('toggle-sidebar', handleToggle);
        return () => {
            window.removeEventListener('toggle-sidebar', handleToggle);
        };
    }, []);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const tab = queryParams.get('tab');
        if (tab === 'profile') {
            setActiveTab('profile');
        } else if (tab === 'applications') {
            setActiveTab('applications');
        } else if (tab === 'experience') {
            setActiveTab('experience');
        } else {
            setActiveTab('dashboard');
        }
    }, [location.search]);

    const handleLogout = () => {
        localStorage.removeItem("user");
        navigate('/login');
    };

    const handleApply = async (job) => {
        if (!user) return;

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
            alert("Failed to submit application.");
        }
    };

    return (
        <div className={(activeTab === 'dashboard' ? 'home-container' : 'dashboard-container') + ' has-sidebar'}>
            {activeTab === 'dashboard' && (
                <div style={{ width: '100%', maxWidth: '1200px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', margin: '0 auto' }}>
                    <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', padding: 0 }}>
                        <div>
                            <h1 className="hero-title" style={{ textAlign: 'center' }}>Welcome Back, {user ? user.name : 'Student'}!</h1>
                            <p className="hero-subtitle" style={{ marginBottom: 0, textAlign: 'center' }}>Find and apply to your dream job matching your skillsets.</p> 
                        </div>
                    </div>

                    <div className="hero-section" style={{ marginTop: '2rem', width: '100%', maxWidth: '900px', display: 'flex', justifyContent: 'center' }}>
                        <div className="search-bar-container" style={{ margin: '0 auto', width: '100%' }}>
                            <form className="search-form">
                                <div className="search-input-group">
                                    <input
                                        type="text"
                                        placeholder="Enter skills / designations / companies"
                                        style={{ textAlign: 'left' }}
                                    />
                                </div>

                                <div className="search-separator"></div>

                                <div className="search-select-group">
                                    <select defaultValue="" style={{ textAlign: 'left' }}>
                                        <option value="" disabled>Select experience</option>
                                        <option>Fresher (1 Yr)</option>
                                        <option>2 Yrs</option>
                                        <option>3 Yrs</option>
                                        <option>4 Yrs</option>
                                        <option>5+ Yrs</option>
                                    </select>
                                </div>

                                <div className="search-separator"></div>

                                <div className="search-input-group">
                                    <input
                                        type="text"
                                        placeholder="Enter location"
                                        style={{ textAlign: 'left' }}
                                    />
                                </div>

                                <button type="button" className="search-btn">
                                    <b>Search</b>
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="categories-container" style={{ justifyContent: 'center', paddingLeft: 0, paddingRight: 0, marginTop: '2rem' }}>
                        {CATEGORIES.map((cat, idx) => (
                            <div key={idx} className="category-pill">
                                <span className="category-icon">{cat.icon}</span>
                                <span className="category-name">{cat.name}</span>
                            </div>
                        ))}
                    </div>

                    <div className="featured-jobs-section" style={{ paddingLeft: 0, paddingRight: 0, marginTop: '3.5rem', alignSelf: 'center', textAlign: 'center' }}>
                        <h2 className="section-title" style={{ textAlign: 'center' }}>Featured Jobs For You</h2>
                        <p className="section-subtitle" style={{ textAlign: 'center' }}>Recommended opportunities based on your profile</p>
                        <div className="jobs-container" style={{ justifyContent: 'center' }}>
                            {jobs.map((job) => (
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
                                            <span>{job.location}</span>
                                        </div>

                                        <div className="detail-item">
                                            <span>{job.salary}</span>
                                        </div>

                                        <div className="detail-item">
                                            <span className="job-type-tag">{job.type}</span>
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
                    </div>

                    <div className="interview-questions-section" style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', marginTop: '3.5rem', width: '100%', maxWidth: '1200px' }}>
                        <h2 className="interview-section-title">Interview questions by company</h2>
                        <div className="interview-grid">
                            {INTERVIEW_QUESTIONS.map((item) => (
                                <div key={item.id} className="interview-card">
                                    <div className="interview-card-left">
                                        <div className="interview-logo-container">
                                            <img src={item.logo} alt={`${item.company} Logo`} className="interview-logo" />
                                        </div>
                                        <div className="interview-details">
                                            <h3 className="interview-company-name">{item.company}</h3>
                                            <p className="interview-count">{item.interviews}</p>
                                        </div>
                                    </div>
                                    <div className="interview-card-right">
                                        <svg className="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="9 18 15 12 9 6"></polyline>
                                        </svg>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'profile' && (
                <div className="dashboard-grid-wrapper" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto 4rem auto', padding: '0 1rem' }}>
                    <div className="dashboard-header" style={{ width: '100%', margin: '0 auto 1.5rem auto' }}>
                        <div className="header-wrapper">
                            <div className="header-title-row">
                                <h1 className="dashboard-title" style={{ color: '#10b981', margin: 0 }}>
                                    My Profile
                                </h1>
                            </div>
                            <p className="dashboard-subtitle" style={{ margin: 0 }}>
                                View and update your personal and professional credentials.
                            </p>
                        </div>
                    </div>
                    <div className="dashboard-grid" style={{ width: '100%', margin: 0, alignItems: 'stretch' }}>
                        {/* Left Column (Profile Picture + My Resume) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%', height: '100%' }}>
                            {/* Profile Photo Card */}
                            <div className="dashboard-card" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '1.25rem' }}>
                                <h2 className="dashboard-card-title" style={{ alignSelf: 'flex-start', marginBottom: '1rem', fontSize: '1.2rem' }}>Profile Picture</h2>
                                <div style={{ position: 'relative', width: '150px', height: '150px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #10b981', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e293b', marginBottom: '1.25rem', boxShadow: '0 8px 20px -5px rgba(0, 0, 0, 0.3)' }}>
                                    {profile.photo ? (
                                        <img src={profile.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ color: '#cbd5e1', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <svg style={{ width: '56px', height: '56px', color: '#94a3b8' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                                    <button
                                        type="button"
                                        className="dashboard-btn"
                                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                        onClick={() => document.getElementById('student-photo-upload-input').click()}
                                    >
                                        Upload Photo
                                    </button>
                                    {profile.photo && (
                                        <button
                                            type="button"
                                            className="dashboard-btn"
                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', backgroundColor: '#ef4444', borderColor: '#ef4444' }}
                                            onClick={handleRemovePhoto}
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    id="student-photo-upload-input"
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                />
                                <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.5rem', marginBottom: 0 }}>
                                    Max file size: 2MB.
                                </p>
                            </div>

                            {/* Resume Card */}
                            <div className="dashboard-card" style={{ width: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                <h2 className="dashboard-card-title">My Resume</h2>
                                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                                    Upload your latest resume to apply for jobs. Accepted formats: PDF, DOC, DOCX. Max file size: 2MB.
                                </p>

                                {!profile.resume ? (
                                    <div
                                        className={`resume-upload-zone ${dragActive ? 'drag-active' : ''}`}
                                        onDragEnter={handleDrag}
                                        onDragOver={handleDrag}
                                        onDragLeave={handleDrag}
                                        onDrop={handleDrop}
                                        onClick={() => document.getElementById('resume-file-input').click()}
                                    >
                                        <input
                                            type="file"
                                            id="resume-file-input"
                                            style={{ display: 'none' }}
                                            accept=".pdf,.doc,.docx"
                                            onChange={handleFileChange}
                                        />
                                        <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '48px', height: '48px', color: '#10b981', marginBottom: '1rem' }}>
                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                            <polyline points="17 8 12 3 7 8" />
                                            <line x1="12" y1="3" x2="12" y2="15" />
                                        </svg>
                                        <p style={{ fontWeight: '600', color: '#ffffff', margin: '0 0 0.25rem 0' }}>Drag & drop your resume here</p>
                                        <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>or click to browse from files</p>
                                    </div>
                                ) : (
                                    <div className="resume-info-card">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%' }}>
                                            <div className="resume-icon-container">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '28px', height: '28px', color: '#10b981' }}>
                                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                    <polyline points="14 2 14 8 20 8" />
                                                    <line x1="16" y1="13" x2="8" y2="13" />
                                                    <line x1="16" y1="17" x2="8" y2="17" />
                                                    <polyline points="10 9 9 9 8 9" />
                                                </svg>
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                                <h4 style={{ color: '#ffffff', margin: '0 0 0.25rem 0', fontSize: '0.95rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {profile.resume.name}
                                                </h4>
                                                <p style={{ color: '#9ca3af', margin: 0, fontSize: '0.8rem' }}>
                                                    Size: {profile.resume.size} &bull; Uploaded: {profile.resume.date}
                                                </p>
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    onClick={handleDownloadResume}
                                                    className="action-btn approve-btn"
                                                    style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 0 }}
                                                    title="Download Resume"
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '16px', height: '16px' }}>
                                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                        <polyline points="7 10 12 15 17 10" />
                                                        <line x1="12" y1="15" x2="12" y2="3" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={handleDeleteResume}
                                                    className="action-btn reject-btn"
                                                    style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 0 }}
                                                    title="Delete Resume"
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '16px', height: '16px' }}>
                                                        <polyline points="3 6 5 6 21 6" />
                                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                        <line x1="10" y1="11" x2="10" y2="17" />
                                                        <line x1="14" y1="11" x2="14" y2="17" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-start' }}>
                                            <button
                                                onClick={() => document.getElementById('replace-resume-file-input').click()}
                                                className="dashboard-btn"
                                                style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.85rem', backgroundColor: 'transparent', border: '1px solid #10b981', color: '#10b981' }}
                                            >
                                                Replace File
                                            </button>
                                            <input
                                                type="file"
                                                id="replace-resume-file-input"
                                                style={{ display: 'none' }}
                                                accept=".pdf,.doc,.docx"
                                                onChange={handleFileChange}
                                            />
                                        </div>
                                    </div>
                                )}

                                {resumeError && (
                                    <p style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '1rem', marginBottom: 0, textAlign: 'left', fontWeight: '500' }}>
                                        {resumeError}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Right Column (Personal Credentials + Certifications) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', width: '100%', height: '100%' }}>
                            {/* Profile Form Card */}
                            <div className="dashboard-card" style={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <h2 className="dashboard-card-title">Personal Credentials</h2>
                                <form className="dashboard-form" onSubmit={async (e) => {
                                    e.preventDefault();
                                    const success = await saveProfileToBackend(profile);
                                    if (success) {
                                        alert("Profile updated successfully!");
                                    }
                                }}>
                                    <div className="form-group">
                                        <label htmlFor="profileName">Full Name</label>
                                        <input
                                            type="text"
                                            id="profileName"
                                            value={profile.name || ''}
                                            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="profileEmail">Email Address</label>
                                        <input
                                            type="email"
                                            id="profileEmail"
                                            value={profile.email || ''}
                                            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="profilePhone">Phone Number</label>
                                        <input
                                            type="text"
                                            id="profilePhone"
                                            value={profile.phone || ''}
                                            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="profileEdu">Education</label>
                                        <input
                                            type="text"
                                            id="profileEdu"
                                            value={profile.education || ''}
                                            onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="profileExp">Experience</label>
                                        <input
                                            type="text"
                                            id="profileExp"
                                            value={profile.experience || ''}
                                            onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                                            placeholder="e.g. Fresher, 2 Yrs, etc."
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="profileSkills">Skills / Tags (Comma separated)</label>
                                        <input
                                            type="text"
                                            id="profileSkills"
                                            value={profile.skills || ''}
                                            onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="dashboard-btn"
                                        style={{
                                            padding: '0.6rem 1.2rem',
                                            fontSize: '0.9rem',
                                            width: 'fit-content',
                                            margin: '0.5rem auto 0 auto'
                                        }}
                                    >
                                        Save Profile Changes
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Certifications Card */}
                    <div className="dashboard-card" style={{ width: '100%', display: 'flex', flexDirection: 'column', marginTop: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 className="dashboard-card-title" style={{ margin: 0 }}>Certifications</h2>
                            {!showCertForm && (
                                <button
                                    onClick={() => setShowCertForm(true)}
                                    className="dashboard-btn"
                                    style={{ margin: 0, padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                >
                                    <span>+</span> Add New
                                </button>
                            )}
                        </div>

                        {/* Add Certification Form */}
                        {showCertForm && (
                            <form
                                onSubmit={handleAddCertification}
                                style={{
                                    marginBottom: '1.5rem',
                                    padding: '1.5rem',
                                    borderRadius: '8px',
                                    background: 'rgba(15, 23, 42, 0.4)',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '1rem',
                                    textAlign: 'left'
                                }}
                            >
                                <h4 style={{ color: '#ffffff', margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: '600' }}>Add Certification</h4>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1' }}>Certification Name</label>
                                    <input
                                        type="text"
                                        value={newCert.name}
                                        onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                                        placeholder="e.g. AWS Certified Solutions Architect"
                                        required
                                        style={{
                                            backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '6px',
                                            color: '#ffffff',
                                            padding: '0.6rem',
                                            fontSize: '0.9rem',
                                            outline: 'none'
                                        }}
                                    />
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1' }}>Issuing Organization</label>
                                    <input
                                        type="text"
                                        value={newCert.issuer}
                                        onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                                        placeholder="e.g. Amazon Web Services (AWS)"
                                        required
                                        style={{
                                            backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '6px',
                                            color: '#ffffff',
                                            padding: '0.6rem',
                                            fontSize: '0.9rem',
                                            outline: 'none'
                                        }}
                                    />
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1' }}>Year of Issue</label>
                                    <input
                                        type="text"
                                        value={newCert.year}
                                        onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                                        placeholder="e.g. 2026"
                                        required
                                        style={{
                                            backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '6px',
                                            color: '#ffffff',
                                            padding: '0.6rem',
                                            fontSize: '0.9rem',
                                            outline: 'none'
                                        }}
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                    <button
                                        type="submit"
                                        className="dashboard-btn"
                                        style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                                    >
                                        Add
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCertForm(false);
                                            setNewCert({ name: '', issuer: '', year: '' });
                                        }}
                                        className="dashboard-btn"
                                        style={{
                                            margin: 0,
                                            padding: '0.5rem 1rem',
                                            fontSize: '0.85rem',
                                            backgroundColor: 'transparent',
                                            border: '1px solid rgba(255, 255, 255, 0.2)',
                                            color: '#ffffff'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Certification List */}
                        {(!profile.certifications || profile.certifications.length === 0) ? (
                            <div style={{
                                padding: '1.5rem',
                                borderRadius: '8px',
                                background: 'rgba(15, 23, 42, 0.2)',
                                border: '1px dashed rgba(255, 255, 255, 0.08)',
                                textAlign: 'center',
                                color: '#9ca3af',
                                fontSize: '0.9rem'
                            }}>
                                No certifications added yet. Click "+ Add New" to add one.
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {profile.certifications.map((cert) => (
                                    <div
                                        key={cert.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '1rem',
                                            borderRadius: '8px',
                                            background: 'rgba(15, 23, 42, 0.4)',
                                            border: '1px solid rgba(255, 255, 255, 0.06)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: 0 }}>
                                            <div style={{
                                                background: 'rgba(16, 185, 129, 0.1)',
                                                borderRadius: '8px',
                                                width: '36px',
                                                height: '36px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0
                                            }}>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px', height: '20px' }}>
                                                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                                                </svg>
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                                <h4 style={{ color: '#ffffff', margin: '0 0 0.15rem 0', fontSize: '0.9rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {cert.name}
                                                </h4>
                                                <p style={{ color: '#cbd5e1', margin: 0, fontSize: '0.8rem' }}>
                                                    {cert.issuer} &bull; {cert.year}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteCertification(cert.id)}
                                            className="action-btn reject-btn"
                                            style={{ padding: '0.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 0, flexShrink: 0 }}
                                            title="Remove Certification"
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px' }}>
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'applications' && (
                <div className="dashboard-grid-wrapper" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto 4rem auto', padding: '0 1rem' }}>
                    <div className="dashboard-header" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto 0.75rem auto' }}>
                        <div className="header-wrapper">
                            <div className="header-title-row">
                                <h1 className="dashboard-title" style={{ color: '#10b981', margin: 0 }}>
                                    My Applications
                                </h1>
                            </div>
                            <p className="dashboard-subtitle" style={{ margin: 0 }}>
                                Review the status of your submitted job applications.
                            </p>
                        </div>
                    </div>
                    <div className="dashboard-grid single-col" style={{ width: '100%', margin: 0 }}>
                        <div className="dashboard-card" style={{ width: '100%' }}>
                            {appliedJobs.length === 0 ? (
                                <p className="no-data">You haven't applied to any jobs yet.</p>
                            ) : (
                                <div className="table-container">
                                    <table className="dashboard-table">
                                        <thead>
                                            <tr>
                                                <th>Position</th>
                                                <th>Company</th>
                                                <th>Location</th>
                                                <th>Type</th>
                                                <th>Applied Date</th>
                                                <th style={{ textAlign: 'center' }}>Status</th>
                                                <th style={{ textAlign: 'center' }}>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {appliedJobs.map((app) => (
                                                <tr key={app.id}>
                                                    <td><strong>{app.title}</strong></td>
                                                    <td>{app.company}</td>
                                                    <td>{app.location}</td>
                                                    <td><span className="badge badge-student">{app.type}</span></td>
                                                    <td>{app.appliedDate}</td>
                                                    <td style={{ textAlign: 'center' }}>
                                                        <span className={`badge ${(app.status === 'Shortlisted' || app.status === 'Shortlisted, Further communication through mail') ? 'badge-recruiter' :
                                                            (app.status === 'Rejected' || app.status === 'Closed') ? 'badge-admin' : 'badge-student'
                                                            }`}>
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: 'center' }}>
                                                        {(app.status === 'Rejected' || app.status === 'Closed') ? (
                                                            <button
                                                                onClick={() => handleDeleteApplication(app.applicationId)}
                                                                className="action-btn reject-btn"
                                                                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', margin: 0, backgroundColor: '#ef4444', borderColor: '#ef4444', color: '#ffffff', width: '70px', textAlign: 'center' }}
                                                            >
                                                                Delete
                                                            </button>
                                                        ) : (
                                                            <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>-</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'experience' && (
                <div className="dashboard-grid-wrapper" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto 4rem auto', padding: '0 1rem' }}>
                    <div className="dashboard-header" style={{ width: '100%', margin: '0 auto 1.5rem auto' }}>
                        <div className="header-wrapper">
                            <div className="header-title-row">
                                <h1 className="dashboard-title" style={{ color: '#10b981', margin: 0 }}>
                                    Work Experience
                                </h1>
                            </div>
                            <p className="dashboard-subtitle" style={{ margin: 0 }}>
                                Manage your professional career history and job roles.
                            </p>
                        </div>
                    </div>

                    <div className="dashboard-grid single-col" style={{ width: '100%', margin: 0 }}>
                        <div className="dashboard-card" style={{ width: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>Experiences</h3>
                                {!showExpForm && (
                                    <button
                                        onClick={() => setShowExpForm(true)}
                                        className="dashboard-btn"
                                        style={{ margin: 0, padding: '0.4rem 0.8rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                    >
                                        <span>+</span> Add New
                                    </button>
                                )}
                            </div>

                            {/* Add Experience Form */}
                            {showExpForm && (
                                <form
                                    onSubmit={handleAddExperience}
                                    style={{
                                        marginBottom: '1.5rem',
                                        padding: '1.5rem',
                                        borderRadius: '8px',
                                        background: 'rgba(15, 23, 42, 0.4)',
                                        border: '1px solid rgba(255, 255, 255, 0.08)',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '1rem',
                                        textAlign: 'left'
                                    }}
                                    className="dashboard-form"
                                >
                                    <h4 style={{ color: '#ffffff', margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: '600' }}>Add Work Experience</h4>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1' }}>Job Title</label>
                                        <input
                                            type="text"
                                            value={newExp.title}
                                            onChange={(e) => setNewExp({ ...newExp, title: e.target.value })}
                                            placeholder="e.g. Frontend Developer"
                                            required
                                            style={{
                                                backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                borderRadius: '6px',
                                                color: '#ffffff',
                                                padding: '0.6rem',
                                                fontSize: '0.9rem',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1' }}>Company</label>
                                        <input
                                            type="text"
                                            value={newExp.company}
                                            onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                                            placeholder="e.g. TCS"
                                            required
                                            style={{
                                                backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                borderRadius: '6px',
                                                color: '#ffffff',
                                                padding: '0.6rem',
                                                fontSize: '0.9rem',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1' }}>Duration (e.g. Jan 2024 - Present)</label>
                                        <input
                                            type="text"
                                            value={newExp.duration}
                                            onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                                            placeholder="e.g. Jan 2024 - Present"
                                            required
                                            style={{
                                                backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                borderRadius: '6px',
                                                color: '#ffffff',
                                                padding: '0.6rem',
                                                fontSize: '0.9rem',
                                                outline: 'none'
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        <label style={{ fontSize: '0.8rem', fontWeight: '600', color: '#cbd5e1' }}>Description</label>
                                        <textarea
                                            value={newExp.description}
                                            onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                                            placeholder="Describe your role and accomplishments..."
                                            rows="3"
                                            style={{
                                                backgroundColor: 'rgba(15, 23, 42, 0.6)',
                                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                                borderRadius: '6px',
                                                color: '#ffffff',
                                                padding: '0.6rem',
                                                fontSize: '0.9rem',
                                                outline: 'none',
                                                resize: 'vertical'
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                                        <button
                                            type="submit"
                                            className="dashboard-btn"
                                            style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                                        >
                                            Add
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowExpForm(false);
                                                setNewExp({ title: '', company: '', duration: '', description: '' });
                                            }}
                                            className="dashboard-btn"
                                            style={{
                                                margin: 0,
                                                padding: '0.5rem 1rem',
                                                fontSize: '0.85rem',
                                                backgroundColor: 'transparent',
                                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                                color: '#ffffff'
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Experience List */}
                            {(!profile.experiences || profile.experiences.length === 0) ? (
                                <div style={{
                                    padding: '1.5rem',
                                    borderRadius: '8px',
                                    background: 'rgba(15, 23, 42, 0.2)',
                                    border: '1px dashed rgba(255, 255, 255, 0.08)',
                                    textAlign: 'center',
                                    color: '#9ca3af',
                                    fontSize: '0.9rem'
                                }}>
                                    No experiences added yet. Click "+ Add New" to add one.
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {profile.experiences.map((exp) => (
                                        <div
                                            key={exp.id}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                justifyContent: 'space-between',
                                                padding: '1.25rem',
                                                borderRadius: '8px',
                                                background: 'rgba(15, 23, 42, 0.4)',
                                                border: '1px solid rgba(255, 255, 255, 0.06)'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: 1, minWidth: 0 }}>
                                                <div style={{
                                                    background: 'rgba(16, 185, 129, 0.1)',
                                                    borderRadius: '8px',
                                                    width: '36px',
                                                    height: '36px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexShrink: 0,
                                                    marginTop: '0.25rem'
                                                }}>
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px', height: '20px' }}>
                                                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                                    </svg>
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                                                    <h4 style={{ color: '#ffffff', margin: '0 0 0.15rem 0', fontSize: '1rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {exp.title}
                                                    </h4>
                                                    <p style={{ color: '#cbd5e1', margin: '0 0 0.5rem 0', fontSize: '0.85rem', fontWeight: '500' }}>
                                                        {exp.company} &bull; {exp.duration}
                                                    </p>
                                                    {exp.description && (
                                                        <p style={{ color: '#9ca3af', margin: 0, fontSize: '0.85rem', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>
                                                            {exp.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteExperience(exp.id)}
                                                className="action-btn reject-btn"
                                                style={{ padding: '0.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: 0, flexShrink: 0 }}
                                                title="Remove Experience"
                                            >
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '14px', height: '14px' }}>
                                                    <polyline points="3 6 5 6 21 6" />
                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Hamburger Sidebar Menu Drawer */}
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

                        <div className="sidebar-links">
                            <button
                                onClick={() => { setActiveTab('dashboard'); setIsMenuOpen(false); navigate('/student-home'); }}
                                className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`}
                            >
                                Home
                            </button>
                            <button
                                onClick={() => { setIsMenuOpen(false); navigate('/find-jobs'); }}
                                className="sidebar-link"
                            >
                                Find Jobs
                            </button>
                            <button
                                onClick={() => { setActiveTab('profile'); setIsMenuOpen(false); navigate('/student-home?tab=profile'); }}
                                className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`}
                            >
                                My Profile
                            </button>
                            <button
                                onClick={() => { setActiveTab('experience'); setIsMenuOpen(false); navigate('/student-home?tab=experience'); }}
                                className={`sidebar-link ${activeTab === 'experience' ? 'active' : ''}`}
                            >
                                My Experience
                            </button>
                            <button
                                onClick={() => { setActiveTab('applications'); setIsMenuOpen(false); navigate('/student-home?tab=applications'); }}
                                className={`sidebar-link ${activeTab === 'applications' ? 'active' : ''}`}
                            >
                                My Applications
                            </button>
                        </div>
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
                                        {user && user.name ? user.name.charAt(0).toUpperCase() : 'S'}
                                    </span>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                                <div style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user ? user.name : 'Student'}
                                </div>
                                <div style={{ color: '#9ca3af', fontSize: '0.85rem', fontWeight: '400', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user ? user.email : ''}
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="sidebar-logout-btn"
                            style={{ marginTop: 0, width: '100%' }}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentHome;
