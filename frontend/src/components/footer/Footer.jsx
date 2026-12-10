import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    return (
        <div className="footer-container">
            <div className="footer-content">
                <div className="footer-brand">
                    <Link to="/" className="footer-brand-logo">
                        <span className="first-word">Job</span>Seek
                    </Link>
                    <p className="footer-brand-desc">
                        Discover exciting opportunities, connect with leading recruiters, and take the next step toward your dream career.
                    </p>
                </div>

                <div className="footer-section">
                    <h3 className="footer-title">Company</h3>
                    <div className="footer-links">
                        <Link to="#" className="footer-link">About Us</Link>
                        <Link to="#" className="footer-link">Careers</Link>
                        <Link to="#" className="footer-link">Contact Us</Link>
                        <Link to="#" className="footer-link">Privacy Policy</Link>
                    </div>
                </div>

                <div className="footer-section">
                    <h3 className="footer-title">For Students</h3>
                    <div className="footer-links">
                        <Link to="/" className="footer-link">Browse Jobs</Link>
                        <Link to="/register" className="footer-link">Student Portal</Link>
                        <Link to="#" className="footer-link">Career Paths</Link>
                        <Link to="#" className="footer-link">Resources</Link>
                    </div>
                </div>

                <div className="footer-section">
                    <h3 className="footer-title">For Recruiters</h3>
                    <div className="footer-links">
                        <Link to="/register" className="footer-link">Post a Job</Link>
                        <Link to="#" className="footer-link">Candidate Search</Link>
                        <Link to="#" className="footer-link">Enterprise Solutions</Link>
                        <Link to="#" className="footer-link">Pricing Plans</Link>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p className="footer-copy">
                    &copy; {new Date().getFullYear()} JobSeek. All rights reserved.
                </p>
                <div className="footer-bottom-links">
                    <Link to="#" className="footer-bottom-link">Terms of Service</Link>
                    <Link to="#" className="footer-bottom-link">Privacy Policy</Link>
                    <Link to="#" className="footer-bottom-link">Cookie Settings</Link>
                </div>
            </div>
        </div>
    );
};

export default Footer;
