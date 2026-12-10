import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/header/Header';
import Footer from './components/footer/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentHome from './pages/StudentHome';
import RecruiterHome from './pages/RecruiterHome';
import AdminHome from './pages/AdminHome';
import ForgotPassword from './pages/forgotpassword';
import ResetPassword from './pages/ResetPassword'
import FindJobs from './pages/FindJobs';

const App = () => {
  return (
    <BrowserRouter>
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/student-home" element={<StudentHome />} />
        <Route path="/recruiter-home" element={<RecruiterHome />} />
        <Route path="/admin-home" element={<AdminHome />} />
        <Route path="/forgotpassword" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/find-jobs" element={<FindJobs />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App; 