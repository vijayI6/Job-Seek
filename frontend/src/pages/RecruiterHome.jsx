import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Dashboard.css';

const INITIAL_JOBS = [
    {
        id: 1,
        title: "Software Engineer",
        company: "Shnoor International LLC",
        location: "Remote / Oman",
        salary: "₹18 - ₹24 LPA",
        type: "Full-time",
        tags: "MERN, JavaScript, Tailwind, PostgreSQL"
    },
    {
        id: 2,
        title: "Backend Developer (Node.js)",
        company: "Apex Tech",
        location: "Chennai, India",
        salary: "₹10 - ₹15 LPA",
        type: "Full-time",
        tags: "JavaScript, Node.js, Express.js"
    }
];

const INITIAL_APPLICANTS = [
    { id: 1, name: "Sai Vijay", email: "saivijay@gmail.com", jobTitle: "Software Engineer", status: "Pending", resumeName: "SaiVijay_Resume.pdf" },
    { id: 2, name: "Rishi machaa", email: "rishi@yahoo.com", jobTitle: "Backend Developer (Node.js)", status: "Shortlisted", resumeName: "Rishi_Machaa_Resume.pdf" },
    { id: 3, name: "Dileep Kumar", email: "dileep@outlook.com", jobTitle: "Software Engineer", status: "Pending", resumeName: "Dileep_Resume.pdf" }
];


const RecruiterHome = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        photo: null,
        company: 'Shnoor International LLC'
    });


    // Form states
    const [title, setTitle] = useState('');
    const [locationState, setLocationState] = useState('');
    const [salary, setSalary] = useState('');
    const [type, setType] = useState('Full-time');
    const [tags, setTags] = useState('');

    const fetchRecruiterJobs = async (recruiterId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/jobs/recruiter/${recruiterId}`);
            if (response.ok) {
                const data = await response.json();
                setJobs(data);
            }
        } catch (err) {
            console.error("Error fetching recruiter jobs:", err);
        }
    };

    const fetchApplicants = async (recruiterId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/applications/recruiter/${recruiterId}`);
            if (response.ok) {
                const data = await response.json();
                setApplicants(data);
            }
        } catch (err) {
            console.error("Error fetching recruiter applicants:", err);
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            if (parsedUser.role && parsedUser.role.toLowerCase() !== 'recruiter') {
                navigate(`/${parsedUser.role.toLowerCase()}-home`);
                return;
            }
            setUser(parsedUser);
            setProfile(prev => ({
                ...prev,
                name: parsedUser.name,
                email: parsedUser.email,
                photo: parsedUser.photo || null,
                company: parsedUser.company || 'Shnoor International LLC'
            }));

            // Fetch profile details from backend
            const fetchProfile = async () => {
                try {
                    const response = await fetch(`http://localhost:5000/api/users/${parsedUser.id}`);
                    if (response.ok) {
                        const data = await response.json();
                        setProfile(prev => ({
                            ...prev,
                            name: data.name || parsedUser.name,
                            email: data.email || parsedUser.email,
                            photo: data.photo || null,
                            company: data.company || 'Shnoor International LLC'
                        }));
                        if (data.photo !== parsedUser.photo || data.name !== parsedUser.name || data.email !== parsedUser.email || data.company !== parsedUser.company) {
                            const syncedUser = {
                                ...parsedUser,
                                name: data.name,
                                email: data.email,
                                photo: data.photo,
                                company: data.company
                            };
                            localStorage.setItem("user", JSON.stringify(syncedUser));
                            setUser(syncedUser);
                        }
                    }
                } catch (err) {
                    console.error("Error fetching profile:", err);
                }
            };
            fetchProfile();
            fetchRecruiterJobs(parsedUser.id);
            fetchApplicants(parsedUser.id);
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
        } else if (tab === 'post-job') {
            setActiveTab('post-job');
        } else if (tab === 'applicants') {
            setActiveTab('applicants');
        } else if (tab === 'my-jobs') {
            setActiveTab('my-jobs');
        } else {
            setActiveTab('dashboard');
        }
    }, [location.search]);

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert("File size must be less than 2MB");
                return;
            }
            const reader = new FileReader();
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

    const saveProfileToBackend = async (updatedProfile) => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) return false;
        try {
            const parsedUser = JSON.parse(storedUser);
            const response = await fetch(`http://localhost:5000/api/users/${parsedUser.id}/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: updatedProfile.name,
                    email: updatedProfile.email,
                    photo: updatedProfile.photo || null,
                    company: updatedProfile.company
                })
            });
            if (response.ok) {
                const resData = await response.json();
                const updatedUser = {
                    ...parsedUser,
                    name: resData.user.name,
                    email: resData.user.email,
                    photo: resData.user.photo,
                    company: resData.user.company
                };
                localStorage.setItem("user", JSON.stringify(updatedUser));
                setUser(updatedUser);
                setProfile(prev => ({
                    ...prev,
                    name: resData.user.name,
                    email: resData.user.email,
                    photo: resData.user.photo,
                    company: resData.user.company || 'Shnoor International LLC'
                }));
                // Refresh recruiter's job postings to see new company name immediately!
                fetchRecruiterJobs(parsedUser.id);
                return true;
            } else {
                const errData = await response.json();
                alert(`Error saving profile: ${errData.error || response.statusText}`);
                return false;
            }
        } catch (err) {
            console.error("Error saving profile:", err);
            alert("Error saving profile.");
            return false;
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        navigate('/login');
    };

    const formatSalary = (val) => {
        if (!val) return '';
        let trimmed = val.trim();
        if (trimmed.includes('₹') || trimmed.toLowerCase().includes('lpa')) {
            return trimmed;
        }
        if (trimmed.includes('-')) {
            const parts = trimmed.split('-').map(p => p.trim());
            return `₹${parts[0]} - ₹${parts[1]} LPA`;
        }
        return `₹${trimmed} LPA`;
    };

    const handlePostJob = async (e) => {
        e.preventDefault();
        if (!title || !locationState || !salary) {
            alert("Please fill out all fields");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/api/jobs", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    recruiterId: user.id,
                    title,
                    company: profile.company || (user ? user.name : "Recruiter Company"),
                    location: locationState,
                    salary: formatSalary(salary),
                    type,
                    tags
                })
            });

            if (response.ok) {
                alert("Job Posted Successfully!");
                fetchRecruiterJobs(user.id);

                // Reset form
                setTitle('');
                setLocationState('');
                setSalary('');
                setType('Full-time');
                setTags('');
                setActiveTab('dashboard');
            } else {
                const data = await response.json();
                alert(data.error || "Failed to post job");
            }
        } catch (err) {
            console.error("Error posting job:", err);
            alert("Failed to submit job posting.");
        }
    };

    const handleStatusChange = async (applicantId, newStatus) => {
        try {
            const response = await fetch(`http://localhost:5000/api/applications/${applicantId}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                alert(`Application status updated to ${newStatus.toLowerCase()}!`);
                fetchApplicants(user.id);
            } else {
                const data = await response.json();
                alert(data.error || "Failed to update status");
            }
        } catch (err) {
            console.error("Error updating status:", err);
            alert("Failed to update status.");
        }
    };

    const handleDownloadResume = (applicant) => {
        if (!applicant.resumeData) {
            alert(`No resume uploaded for ${applicant.name}.`);
            return;
        }

        try {
            const link = document.createElement("a");
            link.href = applicant.resumeData;
            link.download = applicant.resumeName || `${applicant.name.replace(/\s+/g, '')}_Resume.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            console.error("Error downloading resume:", err);
            alert("Failed to download resume.");
        }
    };

    const handleToggleJobStatus = async (jobId) => {
        try {
            const response = await fetch(`http://localhost:5000/api/jobs/${jobId}/toggle-status`, {
                method: "PUT"
            });

            if (response.ok) {
                alert("Job status updated successfully!");
                if (user) {
                    fetchRecruiterJobs(user.id);
                }
            } else {
                const data = await response.json();
                alert(data.error || "Failed to update job status");
            }
        } catch (err) {
            console.error("Error toggling job status:", err);
            alert("Failed to toggle job status.");
        }
    };

    const handleDeleteJob = async (jobId) => {
        if (!window.confirm("Are you sure you want to delete this job posting? This action cannot be undone.")) {
            return;
        }
        try {
            const response = await fetch(`http://localhost:5000/api/jobs/${jobId}`, {
                method: "DELETE"
            });

            if (response.ok) {
                alert("Job deleted successfully!");
                if (user) {
                    fetchRecruiterJobs(user.id);
                    fetchApplicants(user.id);
                }
            } else {
                const data = await response.json();
                alert(data.error || "Failed to delete job");
            }
        } catch (err) {
            console.error("Error deleting job:", err);
            alert("Failed to delete job.");
        }
    };

    const getHeaderContent = () => {
        const userName = user ? user.name : 'Recruiter';
        switch (activeTab) {
            case 'dashboard':
                return {
                    title: 'Dashboard Overview',
                    subtitle: `Manage your jobs and review incoming applications, ${userName}.`
                };
            case 'post-job':
                return {
                    title: 'Post a New Job',
                    subtitle: `Create a new job listing to attract talent, welcome ${userName}.`
                };
            case 'applicants':
                return {
                    title: 'Manage Applications',
                    subtitle: `Review and decide on candidates who applied to your listings.`
                };
            case 'my-jobs':
                return {
                    title: 'My Job Postings',
                    subtitle: `View all job listings you have posted, welcome ${userName}.`
                };
            case 'profile':
                return {
                    title: 'Recruiter Profile',
                    subtitle: `View and update your company details, welcome ${userName}.`
                };
            default:
                return { title: 'Recruiter Dashboard', subtitle: '' };
        }
    };

    const headerContent = getHeaderContent();

    return (
        <div className="dashboard-container has-sidebar">
            <div
                className="dashboard-header"
                style={{
                    maxWidth: '1200px',
                    margin: '0 auto 2rem auto',
                    textAlign: 'left',
                    padding: '0 1rem'
                }}
            >
                <div className="header-wrapper">
                    <div className="header-title-row">
                        <h1 className="dashboard-title">
                            {headerContent.title}
                        </h1>
                    </div>
                    <p className="dashboard-subtitle">
                        {headerContent.subtitle}
                    </p>
                </div>
            </div>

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
                                onClick={() => { setActiveTab('dashboard'); setIsMenuOpen(false); navigate('/recruiter-home'); }}
                                className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`}
                            >
                                Dashboard
                            </button>
                            <button
                                onClick={() => { setActiveTab('post-job'); setIsMenuOpen(false); navigate('/recruiter-home?tab=post-job'); }}
                                className={`sidebar-link ${activeTab === 'post-job' ? 'active' : ''}`}
                            >
                                Post a Job
                            </button>
                            <button
                                onClick={() => { setActiveTab('applicants'); setIsMenuOpen(false); navigate('/recruiter-home?tab=applicants'); }}
                                className={`sidebar-link ${activeTab === 'applicants' ? 'active' : ''}`}
                            >
                                Manage Applications
                            </button>
                            <button
                                onClick={() => { setActiveTab('my-jobs'); setIsMenuOpen(false); navigate('/recruiter-home?tab=my-jobs'); }}
                                className={`sidebar-link ${activeTab === 'my-jobs' ? 'active' : ''}`}
                            >
                                My Job Postings
                            </button>
                            <button
                                onClick={() => { setActiveTab('profile'); setIsMenuOpen(false); navigate('/recruiter-home?tab=profile'); }}
                                className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`}
                            >
                                Recruiter Profile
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
                                        {user && user.name ? user.name.charAt(0).toUpperCase() : 'R'}
                                    </span>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                                <div style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user ? user.name : 'Recruiter'}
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

            {/* Dashboard Overview Tab View */}
            {activeTab === 'dashboard' && (
                <>
                    {/* Stats Summary */}
                    <div className="dashboard-stats">
                        <div className="stat-card">
                            <h4 className="stat-title">Latest Jobs Posted</h4>
                            <p className="stat-value">{jobs.length}</p>
                            <span className="stat-desc">Live jobs receiving traffic</span>
                        </div>

                        <div className="stat-card">
                            <h4 className="stat-title">Total Applicants</h4>
                            <p className="stat-value">{applicants.length}</p>
                            <span className="stat-desc">Reviewing all applications</span>
                        </div>

                        <div className="stat-card">
                            <h4 className="stat-title">Shortlisted</h4>
                            <p className="stat-value">{applicants.filter(a => a.status === 'Shortlisted').length}</p>
                            <span className="stat-desc">Contacted for interviews</span>
                        </div>
                    </div>

                    <div className="dashboard-grid single-col">
                        {/* Active listings */}
                        <div className="dashboard-card">
                            <h3 className="dashboard-card-title">Latest Jobs Posted</h3>
                            <div className="table-container">
                                <table className="dashboard-table">
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Location</th>
                                            <th>Salary</th>
                                            <th>Type</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {jobs.map((job) => (
                                            <tr key={job.id}>
                                                <td><strong>{job.title}</strong></td>
                                                <td>{job.location}</td>
                                                <td>{job.salary}</td>
                                                <td><span className="badge badge-student">{job.type}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Post a Job Tab View */}
            {activeTab === 'post-job' && (
                <div className="dashboard-grid single-col">
                    {/* Form to Post Job */}
                    <div className="dashboard-card form-container-narrow">
                        <h3 className="dashboard-card-title">Post a New Job</h3>
                        <form className="dashboard-form" onSubmit={handlePostJob}>
                            <div className="form-group">
                                <label htmlFor="title">Job Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    placeholder="e.g. Frontend developer"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="location">Location</label>
                                <input
                                    type="text"
                                    id="location"
                                    placeholder="e.g. Remote / Bangalore"
                                    value={locationState}
                                    onChange={(e) => setLocationState(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="salary">Salary Bracket</label>
                                    <input
                                        type="text"
                                        id="salary"
                                        placeholder="e.g. 12 - 15"
                                        value={salary}
                                        onChange={(e) => setSalary(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="type">Job Type</label>
                                    <select
                                        id="type"
                                        value={type}
                                        onChange={(e) => setType(e.target.value)}
                                    >
                                        <option value="Full-time">Full-time</option>
                                        <option value="Part-time">Part-time</option>
                                        <option value="Contract">Contract</option>
                                        <option value="Internship">Internship</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="tags">Skills / Tags (Comma separated)</label>
                                <input
                                    type="text"
                                    id="tags"
                                    placeholder="React, Node.js, JavaScript"
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                />
                            </div>

                            <button
                                type="submit"
                                className="dashboard-btn"
                                style={{
                                    width: '30%',
                                    margin: '0.5rem auto 0 auto',
                                    display: 'block'
                                }}
                            >
                                Post Job
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Manage Applications Tab View */}
            {activeTab === 'applicants' && (
                <div className="dashboard-grid single-col">
                    <div className="dashboard-card">
                        <h3 className="dashboard-card-title">Manage Applicants</h3>
                        <div className="table-container">
                            <table className="dashboard-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Position</th>
                                        <th>Resume</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applicants.map((app) => (
                                        <tr key={app.id}>
                                            <td>{app.name}</td>
                                            <td>{app.email}</td>
                                            <td>{app.jobTitle}</td>
                                            <td>
                                                <button
                                                    onClick={() => handleDownloadResume(app)}
                                                    className="action-btn approve-btn"
                                                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', margin: 0 }}
                                                >
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: '12px', height: '12px' }}>
                                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                        <polyline points="7 10 12 15 17 10" />
                                                        <line x1="12" y1="15" x2="12" y2="3" />
                                                    </svg>
                                                    <span>Resume</span>
                                                </button>
                                            </td>
                                            <td>
                                                <span className={`badge ${app.status === 'Shortlisted' ? 'badge-recruiter' :
                                                    app.status === 'Rejected' ? 'badge-admin' : 'badge-student'
                                                    }`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td>
                                                {app.status === 'Pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleStatusChange(app.id, 'Shortlisted')}
                                                            className="action-btn approve-btn"
                                                        >
                                                            Shortlist
                                                        </button>
                                                        <button
                                                            onClick={() => handleStatusChange(app.id, 'Rejected')}
                                                            className="action-btn reject-btn"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                                {app.status !== 'Pending' && (
                                                    <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Decision Made</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* My Job Postings Tab View */}
            {activeTab === 'my-jobs' && (
                <div className="dashboard-grid single-col" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto 4rem auto', padding: '0 1rem' }}>
                    <div className="dashboard-card">
                        <h3 className="dashboard-card-title">My Job Postings</h3>
                        <div className="table-container">
                            <table className="dashboard-table">
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: 'center' }}>Job Title</th>
                                        <th style={{ textAlign: 'center' }}>Location</th>
                                        <th style={{ textAlign: 'center' }}>Salary Bracket</th>
                                        <th style={{ textAlign: 'center' }}>Job Type</th>
                                        <th style={{ textAlign: 'center' }}>Skills / Tags</th>
                                        <th style={{ textAlign: 'center' }}>Status</th>
                                        <th style={{ textAlign: 'center' }}>Total Applied</th>
                                        <th style={{ textAlign: 'center' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {jobs.length === 0 ? (
                                        <tr>
                                            <td colSpan="8" style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>
                                                You haven't posted any jobs yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        jobs.map((job) => (
                                            <tr key={job.id} style={{ textAlign: 'center' }}>
                                                <td style={{ fontWeight: '600', color: '#ffffff' }}>{job.title}</td>
                                                <td>{job.location}</td>
                                                <td style={{ color: '#10b981' }}>{job.salary}</td>
                                                <td>
                                                    <span className="status-badge shortlisted" style={{ textTransform: 'capitalize' }}>
                                                        {job.type}
                                                    </span>
                                                </td>
                                                <td style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                                                    {typeof job.tags === 'string' ? job.tags : (Array.isArray(job.tags) ? job.tags.join(', ') : '')}
                                                </td>
                                                <td>
                                                    <span className={`badge ${job.isActive ? 'badge-recruiter' : 'badge-admin'}`}>
                                                        {job.isActive ? 'Active' : 'Closed'}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: 'center', fontWeight: 'bold', color: '#10b981' }}>
                                                    {job.appliedCount ?? 0}
                                                </td>
                                                <td style={{ textAlign: 'center' }}>
                                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', alignItems: 'center' }}>
                                                        <button
                                                            onClick={() => handleToggleJobStatus(job.id)}
                                                            className={`action-btn ${job.isActive ? 'reject-btn' : 'approve-btn'}`}
                                                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', margin: 0, width: '75px', textAlign: 'center', whiteSpace: 'nowrap' }}
                                                        >
                                                            {job.isActive ? 'Stop' : 'Resume'}
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteJob(job.id)}
                                                            className="action-btn reject-btn"
                                                            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', margin: 0, width: '75px', textAlign: 'center', whiteSpace: 'nowrap' }}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Recruiter Profile Tab View */}
            {activeTab === 'profile' && (
                <div className="dashboard-grid" style={{ width: '100%', maxWidth: '1200px', margin: '0 auto 4rem auto', padding: '0 1rem', alignItems: 'stretch' }}>
                    {/* Profile Photo Card */}
                    <div className="dashboard-card" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '1.25rem' }}>
                        <h2 className="dashboard-card-title" style={{ alignSelf: 'flex-start', marginBottom: '1rem', fontSize: '1.2rem' }}>Profile Picture</h2>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
                            <div style={{ position: 'relative', width: '150px', height: '150px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #10b981', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e293b', marginBottom: '1.5rem', boxShadow: '0 8px 20px -5px rgba(0, 0, 0, 0.3)' }}>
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
                                    onClick={() => document.getElementById('recruiter-photo-upload-input').click()}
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
                                id="recruiter-photo-upload-input"
                                style={{ display: 'none' }}
                                accept="image/*"
                                onChange={handlePhotoChange}
                            />
                            <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.5rem', marginBottom: 0 }}>
                                Supported formats: JPG, PNG, GIF. Max file size: 2MB.
                            </p>
                        </div>
                    </div>

                    <div className="dashboard-card" style={{ width: '100%' }}>
                        <form className="dashboard-form" onSubmit={async (e) => {
                            e.preventDefault();
                            const success = await saveProfileToBackend(profile);
                            if (success) {
                                alert("Profile updated successfully!");
                            }
                        }}>
                            <div className="form-group">
                                <label htmlFor="recruiterName">Full Name</label>
                                <input
                                    type="text"
                                    id="recruiterName"
                                    value={profile.name}
                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="recruiterEmail">Email Address</label>
                                <input
                                    type="email"
                                    id="recruiterEmail"
                                    value={profile.email}
                                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="recruiterCompany">Company Name</label>
                                <input
                                    type="text"
                                    id="recruiterCompany"
                                    value={profile.company}
                                    onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                                    required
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
            )}
        </div>
    );
};

export default RecruiterHome;
