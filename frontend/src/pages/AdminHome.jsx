import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Dashboard.css';

const AdminHome = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [searchQuery, setSearchQuery] = useState('');
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        photo: null,
        role: 'Administrator'
    });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                if (parsed.role && parsed.role.toLowerCase() !== 'admin') {
                    navigate(`/${parsed.role.toLowerCase()}-home`);
                    return;
                }
                setUser(parsed);
                setProfile(prev => ({
                    ...prev,
                    name: parsed.name,
                    email: parsed.email,
                    photo: parsed.photo || null
                }));

                // Fetch profile details from backend
                const fetchProfile = async () => {
                    try {
                        const response = await fetch(`http://localhost:5000/api/users/${parsed.id}`);
                        if (response.ok) {
                            const data = await response.json();
                            setProfile(prev => ({
                                ...prev,
                                name: data.name || parsed.name,
                                email: data.email || parsed.email,
                                photo: data.photo || null
                            }));
                            if (data.photo !== parsed.photo || data.name !== parsed.name || data.email !== parsed.email) {
                                const syncedUser = {
                                    ...parsed,
                                    name: data.name,
                                    email: data.email,
                                    photo: data.photo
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
            } catch (e) {
                console.error("Failed to parse user session", e);
                localStorage.removeItem("user");
                navigate('/login');
                return;
            }
        } else {
            navigate('/login');
            return;
        }

        fetchUsers();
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
        setSearchQuery('');
        if (tab === 'profile') {
            setActiveTab('profile');
        } else if (tab === 'users') {
            setActiveTab('users');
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
                    photo: updatedProfile.photo || null
                })
            });
            if (response.ok) {
                const resData = await response.json();
                const updatedUser = {
                    ...parsedUser,
                    name: resData.user.name,
                    email: resData.user.email,
                    photo: resData.user.photo
                };
                localStorage.setItem("user", JSON.stringify(updatedUser));
                setUser(updatedUser);
                setProfile(prev => ({
                    ...prev,
                    name: resData.user.name,
                    email: resData.user.email,
                    photo: resData.user.photo
                }));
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

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await fetch("http://localhost:5000/api/users");
            if (response.ok) {
                const data = await response.json();
                setUsersList(data);
            } else {
                setError("Failed to fetch registered users");
            }
        } catch (err) {
            console.error("Error fetching users:", err);
            setError("Connection to backend failed");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId, userName) => {
        if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/users/${userId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                alert(`User ${userName} deleted successfully.`);
                // Filter the deleted user out of the state
                setUsersList(usersList.filter(u => u.id !== userId));
            } else {
                alert("Failed to delete user from database.");
            }
        } catch (err) {
            console.error("Error deleting user:", err);
            alert("Error connecting to server to delete user.");
        }
    };

    // Calculate metrics
    const studentCount = usersList.filter(u => u.role && u.role.toLowerCase() === 'student').length;
    const recruiterCount = usersList.filter(u => u.role && u.role.toLowerCase() === 'recruiter').length;
    const adminCount = usersList.filter(u => u.role && u.role.toLowerCase() === 'admin').length;

    const handleLogout = () => {
        localStorage.removeItem("user");
        navigate('/login');
    };

    const getHeaderContent = () => {
        const userName = user ? user.name : 'Admin';
        switch (activeTab) {
            case 'dashboard':
                return {
                    title: 'Admin Dashboard',
                    subtitle: `Overview of registered accounts and platform stats, welcome ${userName}.`
                };
            case 'users':
                return {
                    title: 'Manage Platform Users',
                    subtitle: `Manage accounts, edit details, and modify user permissions, welcome ${userName}.`
                };
            case 'profile':
                return {
                    title: 'Admin Profile',
                    subtitle: `View and update your personal credentials, welcome ${userName}.`
                };
            default:
                return { title: 'Admin Dashboard', subtitle: '' };
        }
    };

    const headerContent = getHeaderContent();

    const filteredUsers = usersList.filter(usr => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        return (
            usr.id.toString().includes(query) ||
            (usr.name && usr.name.toLowerCase().includes(query)) ||
            (usr.email && usr.email.toLowerCase().includes(query)) ||
            (usr.role && usr.role.toLowerCase().includes(query))
        );
    });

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
                                onClick={() => { setActiveTab('dashboard'); setIsMenuOpen(false); navigate('/admin-home'); }}
                                className={`sidebar-link ${activeTab === 'dashboard' ? 'active' : ''}`}
                            >
                                Dashboard
                            </button>
                            <button
                                onClick={() => { setActiveTab('users'); setIsMenuOpen(false); navigate('/admin-home?tab=users'); }}
                                className={`sidebar-link ${activeTab === 'users' ? 'active' : ''}`}
                            >
                                Manage Platform Users
                            </button>
                            <button
                                onClick={() => { setActiveTab('profile'); setIsMenuOpen(false); navigate('/admin-home?tab=profile'); }}
                                className={`sidebar-link ${activeTab === 'profile' ? 'active' : ''}`}
                            >
                                Admin Profile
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
                                        {user && user.name ? user.name.charAt(0).toUpperCase() : 'A'}
                                    </span>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                                <div style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {user ? user.name : 'Admin'}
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

            {/* Stats Summary */}
            {activeTab === 'dashboard' && (
                <>
                    <div className="dashboard-stats">
                        <div className="stat-card">
                            <h4 className="stat-title">Total Users</h4>
                            <p className="stat-value">{usersList.length}</p>
                            <span className="stat-desc">Active accounts in database</span>
                        </div>
                        <div className="stat-card stat-card-student">
                            <h4 className="stat-title">Students</h4>
                            <p className="stat-value">{studentCount}</p>
                            <span className="stat-desc">Registered job seekers</span>
                        </div>
                        <div className="stat-card stat-card-recruiter">
                            <h4 className="stat-title">Recruiters</h4>
                            <p className="stat-value">{recruiterCount}</p>
                            <span className="stat-desc">Company accounts</span>
                        </div>
                        <div className="stat-card stat-card-admin">
                            <h4 className="stat-title">Admins</h4>
                            <p className="stat-value">{adminCount}</p>
                            <span className="stat-desc">Administrators</span>
                        </div>
                    </div>

                    {/* Welcome Info Panel */}
                    {/* Welcome Info Panel */}
                    <div className="dashboard-card welcome-card">
                        <h3 className="dashboard-card-title">Welcome to the Admin Control Center</h3>
                        <p>
                            You are logged in as an administrator. From this interface, you can monitor the platform health, review registered user groups (Students, Recruiters, and Admins), and manage access permissions.
                        </p>
                        <div className="info-boxes">
                            <div className="info-box info-box-success">
                                <h4>Manage Accounts</h4>
                                <p>Open the hamburger menu at the top left to list, review details, or remove user accounts.</p>
                            </div>
                            <div className="info-box info-box-info">
                                <h4>Platform Integrity</h4>
                                <p>Review metrics and count values for each account type to balance user activity logs.</p>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* User Management Section */}
            {activeTab === 'users' && (
                <div className="dashboard-grid single-col">
                    <div className="dashboard-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, color: '#ffffff' }}>Manage Platform Users</h3>
                            {!loading && !error && usersList.length > 0 && (
                                <div style={{ width: '100%', maxWidth: '320px' }}>
                                    <input
                                        type="text"
                                        placeholder="Search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="search-bar-input"
                                        style={{ margin: 0 }}
                                    />
                                </div>
                            )}
                        </div>

                        {loading ? (
                            <p style={{ color: '#9ca3af', fontStyle: 'italic' }}>Loading users from database...</p>
                        ) : error ? (
                            <p style={{ color: '#ef4444' }}>{error}. Check that the backend server is running.</p>
                        ) : usersList.length === 0 ? (
                            <p className="no-data">No users currently registered in the database.</p>
                        ) : (
                            <>

                                {filteredUsers.length === 0 ? (
                                    <p className="no-data">No users match your search query.</p>
                                ) : (
                                    <div className="table-container">
                                        <table className="dashboard-table">
                                            <thead>
                                                <tr>
                                                    <th style={{ textAlign: 'center' }}>User ID</th>
                                                    <th style={{ textAlign: 'center' }}>Full Name</th>
                                                    <th style={{ textAlign: 'center' }}>Email Address</th>
                                                    <th style={{ textAlign: 'center' }}>Role / Account Type</th>
                                                    <th style={{ textAlign: 'center' }}>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredUsers.map((usr) => (
                                                    <tr key={usr.id} style={{ textAlign: 'center' }}>
                                                        <td>#{usr.id}</td>
                                                        <td><strong>{usr.name}</strong></td>
                                                        <td>{usr.email}</td>
                                                        <td>
                                                            <span className={`badge badge-${usr.role.toLowerCase()}`}>
                                                                {usr.role}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <button
                                                                onClick={() => handleDeleteUser(usr.id, usr.name)}
                                                                className="action-btn delete-btn"
                                                                disabled={user && user.email === usr.email} // Don't let logged-in admin delete themselves
                                                            >
                                                                Delete Account
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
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
                                    onClick={() => document.getElementById('admin-photo-upload-input').click()}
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
                                id="admin-photo-upload-input"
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
                                <label htmlFor="adminName">Full Name</label>
                                <input
                                    type="text"
                                    id="adminName"
                                    value={profile.name}
                                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="adminEmail">Email Address</label>
                                <input
                                    type="email"
                                    id="adminEmail"
                                    value={profile.email}
                                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <input
                                    type="text"
                                    value={profile.role}
                                    disabled
                                    style={{ opacity: 0.7, cursor: 'not-allowed' }}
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

export default AdminHome;
