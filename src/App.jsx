import { useEffect } from 'react'

import './App.css'
import { Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Doctors from './pages/Doctors'
import About from './pages/About'
import Contact from './pages/Contact'
import MyProfile from './pages/MyProfile'
import MyAppointment from './pages/MyAppointment'
import Appointment from './pages/Appointment'
import Login from './pages/Login'
import Portal from './pages/Portal'
import AdminDashboard from './pages/AdminDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import SymptomChecker from './pages/SymptomChecker'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { DoctorsProvider } from './context/DoctorsContext'

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

function App() {
  const { pathname } = useLocation();
  const isStaffRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin-') ||
    pathname.startsWith('/admin/') ||
    pathname === '/doctor' ||
    pathname.startsWith('/doctor-') ||
    pathname.startsWith('/doctor/');

  return (
    <DoctorsProvider>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col justify-between">
        <div>
          {!isStaffRoute && <Navbar />}

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/doctors/:speciality" element={<Doctors />} />
            <Route path="/login" element={<Login />} />
            <Route path="/portal" element={<Portal />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/*" element={<AdminDashboard />} />
            <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/doctor/*" element={<DoctorDashboard />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/my-profile" element={<MyProfile />} />
            <Route path="/profile" element={<MyProfile />} />
            <Route path="/my-appointments" element={<MyAppointment />} />
            <Route path="/appointments" element={<MyAppointment />} />
            <Route path="/appointment/:docId" element={<Appointment />} />
            <Route path="/symptom-checker" element={<SymptomChecker />} />
          </Routes>
        </div>

        {!isStaffRoute && <Footer />}
      </div>
    </DoctorsProvider>
  )
}

export default App
