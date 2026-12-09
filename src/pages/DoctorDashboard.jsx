import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import {
  fetchDoctors,
  fetchDoctorAppointments,
  fetchDoctorById,
  acceptDoctorAppointment,
  rejectDoctorAppointment,
  completeDoctorAppointment,
} from '../redux/doctorSlice';
import { assets } from '../assets/assets_admin/assets.js';
import { useDoctors } from '../context/DoctorsContext.jsx';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const contextDoctors = useDoctors();

  const {
    doctorsList,
    doctorAppointments,
    doctorAppointmentsLoading,
    doctorAppointmentsError,
    appointmentActionLoadingId,
  } = useSelector((state) => state.doctor);

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'appointments', 'profile'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check doctor authentication & fetch live appointments & doctors list
  useEffect(() => {
    const doctorToken = localStorage.getItem('doctorToken');
    if (!doctorToken) {
      navigate('/portal');
    } else {
      dispatch(fetchDoctorAppointments());
      if (!doctorsList || doctorsList.length === 0) {
        dispatch(fetchDoctors());
      }
    }
  }, [navigate, dispatch]);

  // Fetch doctor profile from GET /api/doctors/:id using dynamic doctor ID
  useEffect(() => {
    const doctorToken = localStorage.getItem('doctorToken');
    if (!doctorToken) return;

    const storedUser = localStorage.getItem('portalUser');
    const portalUser = storedUser ? JSON.parse(storedUser) : null;

    const matchedDoc = doctorsList?.find(
      (d) =>
        (portalUser?.username && d.user?.username === portalUser.username) ||
        (portalUser?.email && d.user?.email === portalUser.email)
    );

    const targetDoctorId =
      portalUser?.doctorId ||
      portalUser?.id ||
      doctorAppointments?.[0]?.doctorId ||
      matchedDoc?.id;

    if (!targetDoctorId) return;

    dispatch(fetchDoctorById(targetDoctorId))
      .unwrap()
      .then((data) => {
        if (!data) return;
        const formatted = {
          name: data.name?.startsWith('Dr.') ? data.name : `Dr. ${data.name || 'Doctor'}`,
          speciality: data.speciality || 'General physician',
          degree: data.degree || 'MBBS',
          experience:
            typeof data.experience === 'number'
              ? `${data.experience} Years`
              : data.experience || '1 Year',
          about: data.about || '',
          fees: data.fees ?? 500,
          image: data.image || assets.doctor_icon,
          address:
            typeof data.address === 'string'
              ? { line1: data.address, line2: '' }
              : data.address || { line1: '', line2: '' },
          available: data.available !== undefined ? data.available : true,
        };
        setDoctorProfile(formatted);
        setProfileImgPreview(formatted.image);
      })
      .catch((err) => {
        console.warn('Failed to fetch doctor profile:', err);
      });
  }, [activeTab, doctorAppointments, doctorsList, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/portal');
  };

  // Logged-in Doctor Profile Info
  const [doctorProfile, setDoctorProfile] = useState(() => {
    const saved = localStorage.getItem('doctor_profile_data');
    if (saved) return JSON.parse(saved);

    const storedUser = localStorage.getItem('portalUser');
    const user = storedUser ? JSON.parse(storedUser) : null;
    const defaultDoc = contextDoctors[0] || {};

    return {
      name: user?.displayName || defaultDoc.name || 'Dr. Richard James',
      speciality: defaultDoc.speciality || 'General physician',
      degree: defaultDoc.degree || 'MBBS, MD',
      experience: defaultDoc.experience || '4 Years',
      about:
        defaultDoc.about ||
        'Experienced practitioner committed to comprehensive patient care, preventive medicine, and customized treatment plans.',
      fees: defaultDoc.fees || 500,
      image: defaultDoc.image || assets.doctor_icon,
      address: {
        line1: defaultDoc.address?.line1 || '17th Cross, Richmond Road',
        line2: defaultDoc.address?.line2 || 'Near City Healthcare Center',
      },
      available: true,
    };
  });

  const [profileSaved, setProfileSaved] = useState(false);
  const [profileImgPreview, setProfileImgPreview] = useState(doctorProfile.image);

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setProfileImgPreview(url);
      setDoctorProfile((prev) => ({ ...prev, image: url }));
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    localStorage.setItem('doctor_profile_data', JSON.stringify(doctorProfile));
    setProfileSaved(true);
    setTimeout(() => {
      setProfileSaved(false);
    }, 2500);
  };

  // Normalize live API appointments for UI rendering
  const appointments = useMemo(() => {
    if (doctorAppointments && doctorAppointments.length > 0) {
      return doctorAppointments.map((apt) => ({
        id: apt.id,
        patientName: apt.patientName || 'Patient',
        patientAge: apt.patientAge || '--',
        patientImage: assets.patients_icon,
        dateTime: `${apt.appointmentDate || ''}${apt.appointmentTime ? ', ' + apt.appointmentTime : ''}`,
        fees: apt.amount ?? doctorProfile.fees ?? 500,
        paymentMethod: apt.paymentMethod || 'Online',
        isPaid: (apt.status || '').toUpperCase() === 'COMPLETED',
        status: (apt.status || 'PENDING').toUpperCase(),
      }));
    }
    return [];
  }, [doctorAppointments, doctorProfile.fees]);

  // Accept Appointment (PUT /api/doctors/appointments/:id/accept)
  const handleAcceptAppointment = (id) => {
    dispatch(acceptDoctorAppointment(id));
  };

  // Reject Appointment (PUT /api/doctors/appointments/:id/reject)
  const handleRejectAppointment = (id) => {
    dispatch(rejectDoctorAppointment(id));
  };

  // Complete Appointment (PUT /api/doctors/appointments/:id/complete)
  const handleCompleteAppointment = (id) => {
    dispatch(completeDoctorAppointment(id));
  };

  // Computed KPIs
  const totalEarnings = appointments
    .filter((a) => a.status === 'COMPLETED' || a.isPaid)
    .reduce((acc, curr) => acc + (Number(curr.fees) || 0), 0);

  const uniquePatients = new Set(appointments.map((a) => a.patientName)).size;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* =========================================================================
          DOCTOR TOP NAVBAR - SIGNATURE SLATE-900/BLUE-900 PROJECT DESIGN
      ========================================================================= */}
      <header className="sticky top-0 z-30 w-full bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border-b border-blue-800 shadow-xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          {/* Mobile Sidebar Toggle Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Logo & Doctor Badge */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/MediSlot.png"
              alt="MediSlot Doctor"
              className="h-10 sm:h-11 w-auto object-contain rounded-lg drop-shadow-md group-hover:scale-105 transition-transform"
            />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              Doctor Portal
            </div>
          </Link>
        </div>

        {/* Doctor Header Profile & Logout */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            onClick={() => setActiveTab('profile')}
            className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-blue-800/80 hover:border-cyan-400/40 cursor-pointer transition-all"
          >
            <img
              src={doctorProfile.image}
              alt={doctorProfile.name}
              className="w-7 h-7 rounded-full object-cover border border-cyan-400"
            />
            <span className="text-xs font-semibold text-white max-w-32 truncate">
              {doctorProfile.name}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-xs sm:text-sm font-semibold px-6 sm:px-8 py-2 rounded-full shadow-md shadow-cyan-900/40 hover:shadow-cyan-400/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            Logout
          </button>
        </div>
      </header>

      {/* =========================================================================
          MAIN CONTAINER (SIDEBAR + CONTENT)
      ========================================================================= */}
      <div className="flex-1 flex overflow-hidden">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-20 md:hidden transition-opacity"
          />
        )}

        {/* =====================================================================
            SIDEBAR - THEMED IN SLATE-900/BLUE-900
        ===================================================================== */}
        <aside
          className={`fixed md:static inset-y-0 left-0 z-20 w-64 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-r border-blue-800/80 flex flex-col pt-6 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } md:translate-x-0 transition-transform duration-200 ease-in-out shadow-2xl`}
        >
          {/* Navigation Items */}
          <div className="flex flex-col gap-1.5 w-full px-2">
            {/* 1. Dashboard */}
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setSidebarOpen(false);
              }}
              className={`flex items-center gap-3.5 py-3 px-5 rounded-xl cursor-pointer transition-all text-sm font-semibold ${activeTab === 'dashboard'
                ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/20 text-cyan-300 border-l-4 border-cyan-400 shadow-lg shadow-cyan-950/50'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
            >
              <div className="w-8 h-8 rounded-lg bg-blue-950/60 border border-blue-800/60 flex items-center justify-center p-1.5">
                <img src={assets.home_icon} alt="Dashboard" className="w-full h-full object-contain filter brightness-200" />
              </div>
              <span>Dashboard</span>
            </button>

            {/* 2. Appointments */}
            <button
              onClick={() => {
                setActiveTab('appointments');
                setSidebarOpen(false);
              }}
              className={`flex items-center gap-3.5 py-3 px-5 rounded-xl cursor-pointer transition-all text-sm font-semibold ${activeTab === 'appointments'
                ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/20 text-cyan-300 border-l-4 border-cyan-400 shadow-lg shadow-cyan-950/50'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
            >
              <div className="w-8 h-8 rounded-lg bg-blue-950/60 border border-blue-800/60 flex items-center justify-center p-1.5">
                <img src={assets.appointment_icon} alt="Appointments" className="w-full h-full object-contain filter brightness-200" />
              </div>
              <span>Appointments</span>
            </button>

            {/* 3. Profile */}
            <button
              onClick={() => {
                setActiveTab('profile');
                setSidebarOpen(false);
              }}
              className={`flex items-center gap-3.5 py-3 px-5 rounded-xl cursor-pointer transition-all text-sm font-semibold ${activeTab === 'profile'
                ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/20 text-cyan-300 border-l-4 border-cyan-400 shadow-lg shadow-cyan-950/50'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
            >
              <div className="w-8 h-8 rounded-lg bg-blue-950/60 border border-blue-800/60 flex items-center justify-center p-1.5">
                <img src={assets.people_icon} alt="Profile" className="w-full h-full object-contain filter brightness-200" />
              </div>
              <span>Profile</span>
            </button>
          </div>

          {/* Quick Doctor Summary in Sidebar */}
          <div className="mt-auto p-4 mx-3 mb-4 rounded-xl bg-slate-950/60 border border-blue-800/50 text-xs text-gray-300">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`w-2 h-2 rounded-full ${doctorProfile.available ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`}
              />
              <span className="font-semibold text-white">
                {doctorProfile.available ? 'Online for Bookings' : 'Unavailable'}
              </span>
            </div>
            <p className="text-[11px] text-cyan-300/80">{doctorProfile.speciality}</p>
          </div>
        </aside>

        {/* =====================================================================
            CONTENT AREA - THEMED IN SLATE-950 WITH BLUE/CYAN GRADIENT ACCENTS
        ===================================================================== */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-950 relative">

          {/* Subtle Ambient Background Glows */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none select-none"></div>
          <div className="absolute bottom-10 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none select-none"></div>

          {/* ===================================================================
              VIEW 1: DASHBOARD
          =================================================================== */}
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-6 relative z-10">

              {/* Header Title */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-800/60 pb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Doctor <span className="text-cyan-400">Dashboard</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-cyan-300/80 mt-1 font-medium">
                    Welcome back, {doctorProfile.name}! Overview of consultations and earnings
                  </p>
                </div>
                <div className="text-xs bg-slate-900 border border-blue-800 px-3.5 py-1.5 rounded-xl text-gray-300 font-medium self-start sm:self-auto">
                  Consultation Status: <span className="text-emerald-400 font-semibold">Active ●</span>
                </div>
              </div>

              {/* KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* 1. Total Earnings */}
                <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/80 rounded-2xl p-6 shadow-xl overflow-hidden hover:border-cyan-500/60 transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-semibold text-cyan-300">Earnings</p>
                      <p className="text-3xl font-extrabold text-white mt-1.5">₹{totalEarnings}</p>
                      <p className="text-[11px] text-gray-400 mt-1">From completed consultations</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center p-3 shadow-inner">
                      <img src={assets.earning_icon} alt="Earnings" className="w-full h-full object-contain filter brightness-150" />
                    </div>
                  </div>
                </div>

                {/* 2. Total Appointments */}
                <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/80 rounded-2xl p-6 shadow-xl overflow-hidden hover:border-cyan-500/60 transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-semibold text-cyan-300">Appointments</p>
                      <p className="text-3xl font-extrabold text-white mt-1.5">{appointments.length}</p>
                      <p className="text-[11px] text-gray-400 mt-1">Scheduled patient visits</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-400/30 flex items-center justify-center p-3 shadow-inner">
                      <img src={assets.appointments_icon} alt="Appointments" className="w-full h-full object-contain filter brightness-150" />
                    </div>
                  </div>
                </div>

                {/* 3. Patients Served */}
                <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/80 rounded-2xl p-6 shadow-xl overflow-hidden hover:border-cyan-500/60 transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-semibold text-cyan-300">Patients</p>
                      <p className="text-3xl font-extrabold text-white mt-1.5">{uniquePatients}</p>
                      <p className="text-[11px] text-gray-400 mt-1">Total treated individuals</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center p-3 shadow-inner">
                      <img src={assets.patients_icon} alt="Patients" className="w-full h-full object-contain filter brightness-150" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Latest Consultations Table */}
              <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-blue-800/80 rounded-2xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-6 py-4 border-b border-blue-800/80 bg-slate-950/70">
                  <div className="flex items-center gap-2.5">
                    <img src={assets.list_icon} alt="Latest Bookings" className="w-5 h-5 filter brightness-200" />
                    <h3 className="font-bold text-white text-base">Latest Bookings</h3>
                  </div>
                  <button
                    onClick={() => setActiveTab('appointments')}
                    className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 underline cursor-pointer transition-colors"
                  >
                    View All Appointments
                  </button>
                </div>

                <div className="divide-y divide-blue-900/40">
                  {appointments.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-blue-900/20 transition-colors"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={item.patientImage}
                          alt={item.patientName}
                          className="w-11 h-11 rounded-full object-cover border-2 border-cyan-400/50"
                        />
                        <div>
                          <p className="text-sm font-semibold text-white">{item.patientName}</p>
                          <p className="text-xs text-cyan-300/80">
                            Age: {item.patientAge} • Payment: <span className="font-medium text-white">{item.paymentMethod}</span>
                          </p>
                          <p className="text-[11px] text-gray-400">{item.dateTime}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <span className="text-xs font-bold text-cyan-300">₹{item.fees}</span>
                        {item.status === 'CANCELLED' || item.status === 'REJECTED' ? (
                          <span className="text-xs font-semibold text-rose-300 bg-rose-950/60 border border-rose-500/40 px-3 py-1 rounded-full">
                            {item.status}
                          </span>
                        ) : item.status === 'COMPLETED' ? (
                          <span className="text-xs font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-full">
                            COMPLETED
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            {item.status === 'PENDING' && (
                              <button
                                onClick={() => handleAcceptAppointment(item.id)}
                                disabled={appointmentActionLoadingId === item.id}
                                title="Accept Appointment"
                                className="px-2.5 py-1 rounded-xl bg-blue-950/70 border border-blue-500/50 hover:bg-blue-800/80 text-cyan-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                              >
                                Accept
                              </button>
                            )}
                            <button
                              onClick={() => handleCompleteAppointment(item.id)}
                              disabled={appointmentActionLoadingId === item.id}
                              title="Mark as Completed"
                              className="w-8 h-8 rounded-xl bg-emerald-950/70 border border-emerald-500/50 hover:bg-emerald-800/80 text-emerald-300 flex items-center justify-center transition cursor-pointer text-xs font-bold disabled:opacity-50"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => handleRejectAppointment(item.id)}
                              disabled={appointmentActionLoadingId === item.id}
                              title="Reject Appointment"
                              className="w-8 h-8 rounded-xl bg-rose-950/70 border border-rose-500/50 hover:bg-rose-800/80 text-rose-300 flex items-center justify-center transition cursor-pointer text-xs font-bold disabled:opacity-50"
                            >
                              ✕
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ===================================================================
              VIEW 2: APPOINTMENTS
          =================================================================== */}
          {activeTab === 'appointments' && (
            <div className="max-w-6xl mx-auto space-y-6 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-800/60 pb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Doctor <span className="text-cyan-400">Appointments</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-cyan-300/80 mt-1 font-medium">
                    Schedule, patient history, and appointment status management
                  </p>
                </div>
                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <button
                    onClick={() => dispatch(fetchDoctorAppointments())}
                    disabled={doctorAppointmentsLoading}
                    className="px-3.5 py-2 rounded-xl border border-blue-800 bg-slate-900/80 hover:bg-blue-900/40 text-cyan-300 hover:text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <span className={doctorAppointmentsLoading ? 'animate-spin' : ''}>⟳</span>
                    <span>{doctorAppointmentsLoading ? 'Refreshing...' : 'Refresh'}</span>
                  </button>
                  <div className="inline-flex items-center gap-2 text-xs bg-slate-900 border border-blue-800 px-3.5 py-2 rounded-xl text-gray-300 font-medium">
                    Total Bookings: <span className="text-cyan-400 font-bold">{appointments.length}</span>
                  </div>
                </div>
              </div>

              {doctorAppointmentsLoading && appointments.length === 0 && (
                <div className="p-12 text-center bg-slate-900/60 border border-blue-800/80 rounded-2xl">
                  <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-cyan-300 text-sm font-medium">Fetching appointments from server...</p>
                </div>
              )}

              {doctorAppointmentsError && appointments.length === 0 && !doctorAppointmentsLoading && (
                <div className="p-6 bg-rose-950/80 border border-rose-500/60 rounded-2xl text-rose-300 flex items-center justify-between">
                  <p className="text-sm font-medium">✕ {doctorAppointmentsError}</p>
                  <button
                    onClick={() => dispatch(fetchDoctorAppointments())}
                    className="px-4 py-1.5 rounded-lg bg-rose-900 text-white text-xs font-semibold hover:bg-rose-800 transition cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-blue-800/80 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-300">
                    <thead className="bg-slate-950/80 border-b border-blue-800 text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                      <tr>
                        <th className="py-4 px-4">#</th>
                        <th className="py-4 px-4">Patient</th>
                        <th className="py-4 px-4">Date & Time</th>
                        <th className="py-4 px-4">Fees</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blue-900/40">
                      {appointments.map((item) => (
                        <tr key={item.id} className="hover:bg-blue-900/20 transition-colors">
                          <td className="py-4 px-4 font-mono text-gray-400 text-xs">#{item.id}</td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.patientImage}
                                alt={item.patientName}
                                className="w-8 h-8 rounded-full object-cover border border-cyan-400/40 bg-slate-800 p-1"
                              />
                              <span className="font-semibold text-white">{item.patientName}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs text-cyan-300/90">{item.dateTime}</td>
                          <td className="py-4 px-4 font-bold text-cyan-300">₹{item.fees}</td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border ${item.status === 'COMPLETED'
                                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                                  : item.status === 'REJECTED' || item.status === 'CANCELLED'
                                    ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                                    : item.status === 'ACCEPTED' || item.status === 'CONFIRMED'
                                      ? 'bg-blue-950/60 border-blue-500/40 text-cyan-300'
                                      : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                                }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            {item.status === 'CANCELLED' || item.status === 'REJECTED' ? (
                              <span className="text-xs text-rose-400 font-medium">{item.status}</span>
                            ) : item.status === 'COMPLETED' ? (
                              <span className="text-xs text-emerald-400 font-medium">✓ Completed</span>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                {item.status === 'PENDING' && (
                                  <button
                                    onClick={() => handleAcceptAppointment(item.id)}
                                    disabled={appointmentActionLoadingId === item.id}
                                    className="px-2.5 py-1 rounded-lg bg-blue-950/70 border border-blue-500/50 hover:bg-blue-800/80 text-cyan-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                                  >
                                    Accept
                                  </button>
                                )}
                                <button
                                  onClick={() => handleCompleteAppointment(item.id)}
                                  disabled={appointmentActionLoadingId === item.id}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/50 hover:bg-emerald-800/80 text-emerald-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                                >
                                  Complete
                                </button>
                                <button
                                  onClick={() => handleRejectAppointment(item.id)}
                                  disabled={appointmentActionLoadingId === item.id}
                                  className="px-2.5 py-1 rounded-lg bg-rose-950/70 border border-rose-500/50 hover:bg-rose-800/80 text-rose-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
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

          {/* ===================================================================
              VIEW 3: PROFILE
          =================================================================== */}
          {activeTab === 'profile' && (
            <div className="max-w-4xl mx-auto space-y-6 relative z-10">
              <div className="border-b border-blue-800/60 pb-4">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Doctor <span className="text-cyan-400">Profile</span>
                </h1>
                <p className="text-xs sm:text-sm text-cyan-300/80 mt-1 font-medium">
                  Manage your practitioner credentials, consultation charges, and patient clinic information
                </p>
              </div>

              {profileSaved && (
                <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-sm font-semibold flex items-center gap-2 shadow-lg">
                  <span>✓</span> Doctor profile updated successfully!
                </div>
              )}

              {/* Profile Card */}
              <div className="relative bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border border-blue-800 rounded-2xl shadow-2xl p-6 sm:p-10 overflow-hidden text-white">

                {/* Watermark logo */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
                  <img
                    src="/MediSlot.png"
                    alt="MediSlot Watermark"
                    className="w-96 h-auto object-contain opacity-15 filter brightness-110 pointer-events-none"
                  />
                </div>

                <form onSubmit={handleProfileSave} className="relative z-10 space-y-6">
                  {/* Photo & Availability Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 bg-slate-950/60 p-5 rounded-2xl border border-blue-800/70 backdrop-blur-md">
                    <div className="flex items-center gap-4">
                      <img
                        src={profileImgPreview || doctorProfile.image}
                        alt="Doctor Profile"
                        className="w-20 h-20 rounded-2xl object-cover border-2 border-cyan-400/80 shadow-md"
                      />
                      <div>
                        <h3 className="text-lg font-bold text-white">{doctorProfile.name}</h3>
                        <p className="text-xs text-cyan-300 font-medium">{doctorProfile.speciality}</p>
                        <p className="text-[11px] text-gray-400">{doctorProfile.degree} • {doctorProfile.experience}</p>
                      </div>
                    </div>

                    {/* Booking Availability Status (Read-Only) */}
                    <div className="flex items-center gap-3 self-start sm:self-auto pt-2 sm:pt-0">
                      <span className="text-xs font-semibold text-gray-200">
                        Available for Appointments
                      </span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full border ${doctorProfile.available
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                          : 'bg-rose-950/80 text-rose-300 border-rose-500/50'
                          }`}
                      >
                        {doctorProfile.available ? 'Active' : 'Offline'}
                      </span>
                    </div>
                  </div>

                  {/* Profile Read-Only Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Doctor Name */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Doctor Name
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={doctorProfile.name}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-gray-200 bg-slate-950/60 backdrop-blur-md cursor-default focus:outline-none"
                      />
                    </div>

                    {/* Speciality */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Speciality
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={doctorProfile.speciality}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-gray-200 bg-slate-950/60 backdrop-blur-md cursor-default focus:outline-none"
                      />
                    </div>

                    {/* Degree */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Education / Degree
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={doctorProfile.degree}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-gray-200 bg-slate-950/60 backdrop-blur-md cursor-default focus:outline-none"
                      />
                    </div>

                    {/* Experience */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Experience
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={doctorProfile.experience}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-gray-200 bg-slate-950/60 backdrop-blur-md cursor-default focus:outline-none"
                      />
                    </div>

                    {/* Consultation Fees */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Consultation Fees (₹)
                      </label>
                      <input
                        type="number"
                        readOnly
                        value={doctorProfile.fees}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-gray-200 bg-slate-950/60 backdrop-blur-md cursor-default focus:outline-none"
                      />
                    </div>

                    {/* Clinic Address Line 1 */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Clinic Address Line 1
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={doctorProfile.address.line1}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-gray-200 bg-slate-950/60 backdrop-blur-md cursor-default focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Clinic Address Line 2 */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                      Clinic Address Line 2
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={doctorProfile.address.line2 || ''}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-gray-200 bg-slate-950/60 backdrop-blur-md cursor-default focus:outline-none"
                    />
                  </div>

                  {/* About Doctor */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                      About Doctor <span className="text-cyan-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={doctorProfile.about}
                      onChange={(e) =>
                        setDoctorProfile((prev) => ({ ...prev, about: e.target.value }))
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md resize-y"
                    />
                  </div>

                  {/* Save CTA Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="px-8 py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-cyan-900/40 hover:shadow-cyan-400/40 hover:scale-105 active:scale-95 transition-all cursor-pointer tracking-wide flex items-center gap-2"
                    >
                      <span>Save Profile Changes</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  </div>
                </form>

              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default DoctorDashboard;
