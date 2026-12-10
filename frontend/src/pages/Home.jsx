import './Home.css';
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
    { name: "Software & IT", icon: "💻" },
    { name: "Export & Import", icon: "🚢" },
    { name: "HR", icon: "👥" },
    { name: "Marketing", icon: "📣" }
];

const INTERVIEW_QUESTIONS = [
    {
        id: 1,
        company: "Shnoor International LLC",
        interviews: "1.7K+ Interviews",
        logo: shnoor
    },
    {
        id: 2,
        company: "Capgemini",
        interviews: "1.6K+ Interviews",
        logo: capgemini
    },
    {
        id: 3,
        company: "Apxor",
        interviews: "816 Interviews",
        logo: apxor
    },
    {
        id: 4,
        company: "TCS",
        interviews: "2.5K+ Interviews",
        logo: tcs
    },
    {
        id: 5,
        company: "Wipro",
        interviews: "2.2K+ Interviews",
        logo: wipro
    },
    {
        id: 6,
        company: "Creditmantri",
        interviews: "488 Interviews",
        logo: creditmantri
    }
];

const COMPANY_CATEGORIES = [
    {
        id: 1,
        title: "Shnoor International LLC",
        img: shnoor,
        count: "120+ jobs"
    },
    {
        id: 2,
        title: "Tata Consultancy Services",
        img: tcs,
        count: "2.3K+ jobs"
    },
    {
        id: 3,
        title: "Apxor",
        img: apxor,
        count: "816 jobs"
    },
    {
        id: 4,
        title: "Tech Mahindra",
        img: tech_mahindra,
        count: "800+ jobs"
    },
    {
        id: 5,
        title: "Capgemini",
        img: capgemini,
        count: "1.1K+ jobs"
    },
    {
        id: 6,
        title: "Wipro",
        img: wipro,
        count: "950+ jobs"
    },
    {
        id: 7,
        title: "Creditmantri",
        img: creditmantri,
        count: "300+ jobs"
    }
];

const Home = () => {
    return (
        <div className="home-container">

            <div className="hero-section">
                <h1 className="hero-title">Find your dream job now</h1>
                <p className="hero-subtitle">5 lakh+ jobs for you to explore</p>

                <div className="search-bar-container">
                    <form className="search-form">
                        <div className="search-input-group">
                            <input
                                type="text"
                                placeholder="Enter skills / designations / companies"
                            />
                        </div>

                        <div className="search-separator"></div>

                        <div className="search-select-group">
                            <select defaultValue="">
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
                            />
                        </div>

                        <button type="button" className="search-btn">
                            <b>Search</b>
                        </button>
                    </form>
                </div>
            </div>

            <div className="categories-container">
                {CATEGORIES.map((cat, idx) => (
                    <div key={idx} className="category-pill">
                        <span className="category-icon">{cat.icon}</span>
                        <span className="category-name">{cat.name}</span>
                    </div>
                ))}
            </div>

            <div className="top-companies-section">
                <h2 className="top-companies-title">Top companies hiring now</h2>
                <div className="companies-container">
                    {COMPANY_CATEGORIES.map((comp) => (
                        <div key={comp.id} className="company-category-card">
                            <div className="company-card-header">
                                <h3 className="company-card-title">{comp.title}</h3>
                            </div>

                            <p className="company-card-count">{comp.count}</p>
                            <div className="logo-strip">
                                {comp.img && (
                                    <img
                                        src={comp.img}
                                        alt={comp.title}
                                        className="company-card-logo"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="featured-jobs-section">
                <h2 className="section-title">Featured Jobs</h2>
                <p className="section-subtitle">Explore top opportunities from leading tech companies</p>
                <div className="jobs-container">
                    {MOCK_JOBS.map((job) => (
                        <div key={job.id} className="job-card">
                            <div className="job-card-header">
                                <div className="company-logo" style={{ backgroundColor: job.logoBg }}>
                                    {job.logoLetter}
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
                                {job.tags.map((tag, i) => (
                                    <span key={i} className="job-tag">{tag}</span>
                                ))}
                            </div>

                            <button className="job-apply-btn">Apply Now</button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="interview-questions-section">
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
    );
};

export default Home;