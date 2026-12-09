import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import { registerDoctor, fetchDoctors, resetDoctorState, toggleAvailability } from '../redux/doctorSlice';
import { fetchAdminAppointments } from '../redux/appointmentSlice';
import { assets } from '../assets/assets_admin/assets.js';
import { useDoctors } from '../context/DoctorsContext.jsx';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const contextDoctors = useDoctors();
  const {
    loading: doctorLoading,
    error: doctorError,
    doctorsList,
    doctorsLoading,
    doctorsError,
  } = useSelector((state) => state.doctor);
  const {
    adminAppointments,
    adminAppointmentsLoading,
    adminAppointmentsError,
  } = useSelector((state) => state.appointment);

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'appointments', 'add-doctor', 'doctors-list'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check admin authentication
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/portal');
    }
  }, [navigate]);

  // Fetch doctors & appointments from API on component mount
  useEffect(() => {
    dispatch(fetchDoctors());
    dispatch(fetchAdminAppointments());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/portal');
  };

  // Local fallback doctors state
  const [allDoctors, setAllDoctors] = useState(() => {
    const savedCustom = localStorage.getItem('custom_admin_doctors');
    const customList = savedCustom ? JSON.parse(savedCustom) : [];
    const baseList = contextDoctors.map((doc) => ({
      ...doc,
      available: doc.available !== undefined ? doc.available : true,
    }));
    return [...customList, ...baseList];
  });

  // Normalized displayed doctors (combining API list or fallback)
  const displayedDoctors = useMemo(() => {
    if (doctorsList && doctorsList.length > 0) {
      return doctorsList.map((doc) => ({
        _id: doc.id ? String(doc.id) : (doc._id || 'doc_' + Math.random()),
        id: doc.id || doc._id,
        name: doc.name?.startsWith('Dr.') ? doc.name : `Dr. ${doc.name || 'Doctor'}`,
        image: doc.image || assets.doctor_icon,
        speciality: doc.speciality || 'Cardiologist',
        degree: doc.degree || 'MBBS',
        experience:
          typeof doc.experience === 'number'
            ? `${doc.experience} Years`
            : (doc.experience || '1 Year'),
        fees: Number(doc.fees) || 500,
        about: doc.about || '',
        address: doc.address || '',
        available: doc.available !== undefined ? doc.available : true,
        user: doc.user || null,
      }));
    }
    return allDoctors;
  }, [doctorsList, allDoctors]);

  // Toggle Doctor Availability
  const toggleDoctorAvailability = (docId) => {
    dispatch(toggleAvailability(docId));
    setAllDoctors((prev) =>
      prev.map((doc) =>
        doc._id === docId || doc.id === docId ? { ...doc, available: !doc.available } : doc
      )
    );
  };

  // Local status overrides for quick UI actions
  const [appointmentStatusOverrides, setAppointmentStatusOverrides] = useState({});

  // Normalize live admin appointments from GET /api/admin/appointments
  const appointments = useMemo(() => {
    if (adminAppointments && adminAppointments.length > 0) {
      return adminAppointments.map((apt) => {
        const matchedDoc = displayedDoctors.find(
          (d) => Number(d.id) === Number(apt.doctorId) || String(d._id) === String(apt.doctorId)
        );
        const status = (appointmentStatusOverrides[apt.id] || apt.status || 'PENDING').toUpperCase();
        return {
          id: apt.id,
          patientName: apt.patientName || 'Patient',
          patientAge: apt.patientAge || '--',
          patientImage: assets.patients_icon,
          doctorId: apt.doctorId,
          doctorName: apt.doctorName
            ? apt.doctorName.startsWith('Dr.')
              ? apt.doctorName
              : `Dr. ${apt.doctorName}`
            : matchedDoc?.name || `Doctor #${apt.doctorId}`,
          doctorSpeciality: matchedDoc?.speciality || 'Specialist',
          doctorImage: matchedDoc?.image || assets.doctor_icon,
          dateTime: `${apt.appointmentDate || ''}${apt.appointmentTime ? ', ' + apt.appointmentTime : ''}`,
          fees: apt.amount ?? 500,
          status,
        };
      });
    }
    return [];
  }, [adminAppointments, displayedDoctors, appointmentStatusOverrides]);

  // Cancel Appointment
  const cancelAppointment = (id) => {
    setAppointmentStatusOverrides((prev) => ({ ...prev, [id]: 'CANCELLED' }));
  };

  // Complete Appointment
  const completeAppointment = (id) => {
    setAppointmentStatusOverrides((prev) => ({ ...prev, [id]: 'COMPLETED' }));
  };

  // Add Doctor Form State
  const [docImg, setDocImg] = useState(null);
  const [docImgPreview, setDocImgPreview] = useState(null);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [experience, setExperience] = useState('5 Years');
  const [fees, setFees] = useState('');
  const [speciality, setSpeciality] = useState('Cardiologist');
  const [degree, setDegree] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [about, setAbout] = useState('');
  const [addDoctorSuccess, setAddDoctorSuccess] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDocImg(file);
      setDocImgPreview(URL.createObjectURL(file));
    }
  };

  const handleAddDoctorSubmit = async (e) => {
    e.preventDefault();

    const doctorData = {
      username: username.trim(),
      email: email.trim(),
      password: password,
      name: name.trim(),
      speciality: speciality,
      degree: degree.trim(),
      experience: parseInt(experience, 10) || Number(experience) || 0,
      fees: Number(fees) || 0,
      address: address2 ? `${address1.trim()}, ${address2.trim()}` : address1.trim(),
      about: about.trim(),
    };

    const formData = new FormData();
    formData.append('doctor', JSON.stringify(doctorData));
    if (docImg) {
      formData.append('image', docImg);
    }

    try {
      const resultAction = await dispatch(registerDoctor(formData));

      if (registerDoctor.fulfilled.match(resultAction)) {
        const registeredData = resultAction.payload;

        const newDoc = {
          _id: registeredData?._id || registeredData?.id || 'doc_custom_' + Date.now(),
          name: registeredData?.name || (name.startsWith('Dr.') ? name : `Dr. ${name}`),
          username: registeredData?.username || username,
          email: registeredData?.email || email,
          speciality: registeredData?.speciality || speciality,
          degree: registeredData?.degree || degree,
          experience: registeredData?.experience ? `${registeredData.experience} Years` : experience,
          about: registeredData?.about || about,
          fees: Number(registeredData?.fees || fees) || 500,
          image: registeredData?.image || registeredData?.imageUrl || docImgPreview || assets.doctor_icon,
          address: {
            line1: address1,
            line2: address2,
          },
          available: true,
        };

        const savedCustom = localStorage.getItem('custom_admin_doctors');
        const customList = savedCustom ? JSON.parse(savedCustom) : [];
        const updatedCustom = [newDoc, ...customList];
        localStorage.setItem('custom_admin_doctors', JSON.stringify(updatedCustom));

        setAllDoctors((prev) => [newDoc, ...prev]);

        setDocImg(null);
        setDocImgPreview(null);
        setUsername('');
        setName('');
        setEmail('');
        setPassword('');
        setFees('');
        setDegree('');
        setAddress1('');
        setAddress2('');
        setAbout('');
        setAddDoctorSuccess(true);

        setTimeout(() => {
          setAddDoctorSuccess(false);
          dispatch(resetDoctorState());
          setActiveTab('doctors-list');
        }, 1200);
      }
    } catch (err) {
      console.error('Error in doctor registration:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      {/* =========================================================================
          ADMIN TOP NAVBAR - SIGNATURE SLATE-900/BLUE-900 PROJECT DESIGN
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

          {/* Logo & Admin Badge */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/MediSlot.png"
              alt="MediSlot Admin"
              className="h-10 sm:h-11 w-auto object-contain rounded-lg drop-shadow-md group-hover:scale-105 transition-transform"
            />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              Admin Portal
            </div>
          </Link>
        </div>

        {/* Actions: Direct Patient Site Link & Logout Button */}
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden sm:inline-flex text-xs font-medium text-cyan-300/80 hover:text-cyan-200 transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5"
          >
            Visit Public Site ↗
          </Link>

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

            {/* 3. Add Doctor */}
            <button
              onClick={() => {
                setActiveTab('add-doctor');
                setSidebarOpen(false);
              }}
              className={`flex items-center gap-3.5 py-3 px-5 rounded-xl cursor-pointer transition-all text-sm font-semibold ${activeTab === 'add-doctor'
                ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/20 text-cyan-300 border-l-4 border-cyan-400 shadow-lg shadow-cyan-950/50'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
            >
              <div className="w-8 h-8 rounded-lg bg-blue-950/60 border border-blue-800/60 flex items-center justify-center p-1.5">
                <img src={assets.add_icon} alt="Add Doctor" className="w-full h-full object-contain filter brightness-200" />
              </div>
              <span>Add Doctor</span>
            </button>

            {/* 4. Doctors List */}
            <button
              onClick={() => {
                setActiveTab('doctors-list');
                setSidebarOpen(false);
              }}
              className={`flex items-center gap-3.5 py-3 px-5 rounded-xl cursor-pointer transition-all text-sm font-semibold ${activeTab === 'doctors-list'
                ? 'bg-gradient-to-r from-cyan-500/25 to-blue-600/20 text-cyan-300 border-l-4 border-cyan-400 shadow-lg shadow-cyan-950/50'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
            >
              <div className="w-8 h-8 rounded-lg bg-blue-950/60 border border-blue-800/60 flex items-center justify-center p-1.5">
                <img src={assets.people_icon} alt="Doctors List" className="w-full h-full object-contain filter brightness-200" />
              </div>
              <span>Doctors List</span>
            </button>
          </div>

          {/* Quick Footer info inside sidebar */}
          <div className="mt-auto p-4 mx-3 mb-4 rounded-xl bg-slate-950/60 border border-blue-800/50 text-xs text-gray-400 text-center">
            <p className="font-semibold text-cyan-300">MediSlot v2.0</p>
            <p className="text-[11px] text-gray-500 mt-0.5">Admin Management</p>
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
                    Admin <span className="text-cyan-400">Dashboard</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-cyan-300/80 mt-1 font-medium">
                    Overview of clinic performance, active appointments, and specialists
                  </p>
                </div>
                <div className="text-xs bg-slate-900 border border-blue-800 px-3.5 py-1.5 rounded-xl text-gray-300 font-medium self-start sm:self-auto">
                  Live Clinic Status: <span className="text-emerald-400 font-semibold">Online ●</span>
                </div>
              </div>

              {/* Stat KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* 1. Total Doctors */}
                <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/80 rounded-2xl p-6 shadow-xl overflow-hidden hover:border-cyan-500/60 transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-semibold text-cyan-300">Total Doctors</p>
                      <p className="text-3xl font-extrabold text-white mt-1.5">{displayedDoctors.length}</p>
                      <p className="text-[11px] text-gray-400 mt-1">Verified practitioners on panel</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center p-3 shadow-inner">
                      <img src={assets.doctor_icon} alt="Doctors" className="w-full h-full object-contain filter brightness-150" />
                    </div>
                  </div>
                </div>

                {/* 2. Appointments */}
                <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/80 rounded-2xl p-6 shadow-xl overflow-hidden hover:border-cyan-500/60 transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-semibold text-cyan-300">Appointments</p>
                      <p className="text-3xl font-extrabold text-white mt-1.5">{appointments.length}</p>
                      <p className="text-[11px] text-gray-400 mt-1">Patient schedules & bookings</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-400/30 flex items-center justify-center p-3 shadow-inner">
                      <img src={assets.appointments_icon} alt="Appointments" className="w-full h-full object-contain filter brightness-150" />
                    </div>
                  </div>
                </div>

                {/* 3. Unique Patients */}
                <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/80 rounded-2xl p-6 shadow-xl overflow-hidden hover:border-cyan-500/60 transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider font-semibold text-cyan-300">Unique Patients</p>
                      <p className="text-3xl font-extrabold text-white mt-1.5">
                        {new Set(appointments.map((a) => a.patientName)).size}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-1">Patients served this cycle</p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center p-3 shadow-inner">
                      <img src={assets.patients_icon} alt="Patients" className="w-full h-full object-contain filter brightness-150" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Latest Bookings Table */}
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
                          src={item.doctorImage || assets.doctor_icon}
                          alt={item.doctorName}
                          className="w-11 h-11 rounded-full object-cover bg-slate-900 border-2 border-cyan-400/50"
                        />
                        <div>
                          <p className="text-sm font-semibold text-white">{item.doctorName}</p>
                          <p className="text-xs text-gray-300">
                            Booking for <span className="font-medium text-cyan-300">{item.patientName}</span>
                          </p>
                          <p className="text-[11px] text-gray-400">{item.dateTime}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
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
                            <span className="text-[11px] font-semibold text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2.5 py-0.5 rounded-full">
                              {item.status}
                            </span>
                            <button
                              onClick={() => completeAppointment(item.id)}
                              title="Mark as Completed"
                              className="w-8 h-8 rounded-xl bg-emerald-950/70 border border-emerald-500/50 hover:bg-emerald-800/80 text-emerald-300 flex items-center justify-center transition cursor-pointer text-xs font-bold"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => cancelAppointment(item.id)}
                              title="Cancel Appointment"
                              className="w-8 h-8 rounded-xl bg-rose-950/70 border border-rose-500/50 hover:bg-rose-800/80 text-rose-300 flex items-center justify-center transition cursor-pointer text-xs font-bold"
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
                    Manage <span className="text-cyan-400">Appointments</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-cyan-300/80 mt-1 font-medium">
                    Complete registry of booked patient consultations and doctor schedules
                  </p>
                </div>
                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <button
                    onClick={() => dispatch(fetchAdminAppointments())}
                    disabled={adminAppointmentsLoading}
                    className="px-3.5 py-2 rounded-xl border border-blue-800 bg-slate-900/80 hover:bg-blue-900/40 text-cyan-300 hover:text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <span className={adminAppointmentsLoading ? 'animate-spin' : ''}>⟳</span>
                    <span>{adminAppointmentsLoading ? 'Refreshing...' : 'Refresh'}</span>
                  </button>
                  <div className="inline-flex items-center gap-2 text-xs bg-slate-900 border border-blue-800 px-3.5 py-2 rounded-xl text-gray-300 font-medium">
                    Total Bookings: <span className="text-cyan-400 font-bold">{appointments.length}</span>
                  </div>
                </div>
              </div>

              {adminAppointmentsLoading && appointments.length === 0 && (
                <div className="p-12 text-center bg-slate-900/60 border border-blue-800/80 rounded-2xl">
                  <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-cyan-300 text-sm font-medium">Fetching appointments from server...</p>
                </div>
              )}

              {adminAppointmentsError && appointments.length === 0 && !adminAppointmentsLoading && (
                <div className="p-6 bg-rose-950/80 border border-rose-500/60 rounded-2xl text-rose-300 flex items-center justify-between">
                  <p className="text-sm font-medium">✕ {adminAppointmentsError}</p>
                  <button
                    onClick={() => dispatch(fetchAdminAppointments())}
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
                        <th className="py-4 px-4">Doctor</th>
                        <th className="py-4 px-4">Fees</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-4 text-center">Action</th>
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
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={item.doctorImage || assets.doctor_icon}
                                alt={item.doctorName}
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = assets.doctor_icon;
                                }}
                                className="w-7 h-7 rounded-full object-cover bg-slate-900 border border-cyan-400/30"
                              />
                              <div>
                                <p className="font-medium text-white text-xs">{item.doctorName}</p>
                                <p className="text-[11px] text-gray-400">{item.doctorSpeciality}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-bold text-cyan-300">₹{item.fees}</td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border ${item.status === 'COMPLETED'
                                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                                  : item.status === 'CANCELLED' || item.status === 'REJECTED'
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
                              <span className="text-xs font-medium text-rose-400">{item.status}</span>
                            ) : item.status === 'COMPLETED' ? (
                              <span className="text-xs font-medium text-emerald-400">✓ Completed</span>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  onClick={() => completeAppointment(item.id)}
                                  title="Mark as Completed"
                                  className="w-7 h-7 rounded-lg bg-emerald-950/70 border border-emerald-500/50 hover:bg-emerald-800/80 text-emerald-300 flex items-center justify-center transition cursor-pointer text-xs font-bold"
                                >
                                  ✓
                                </button>
                                <button
                                  onClick={() => cancelAppointment(item.id)}
                                  title="Cancel Appointment"
                                  className="w-7 h-7 rounded-lg bg-rose-950/70 border border-rose-500/50 hover:bg-rose-800/80 text-rose-300 flex items-center justify-center transition cursor-pointer text-xs font-bold"
                                >
                                  ✕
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
              VIEW 3: ADD DOCTOR
          =================================================================== */}
          {activeTab === 'add-doctor' && (
            <div className="max-w-4xl mx-auto space-y-6 relative z-10">
              <div className="border-b border-blue-800/60 pb-4">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Add <span className="text-cyan-400">Doctor</span>
                </h1>
                <p className="text-xs sm:text-sm text-cyan-300/80 mt-1 font-medium">
                  Register and onboard a certified specialist to the MediSlot practitioner directory
                </p>
              </div>

              {doctorError && (
                <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-300 text-sm font-semibold flex items-center gap-2 shadow-lg">
                  <span>✕</span> {doctorError}
                </div>
              )}

              {addDoctorSuccess && (
                <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-sm font-semibold flex items-center gap-2 shadow-lg">
                  <span>✓</span> Doctor registered successfully via API! Redirecting to Doctors List...
                </div>
              )}

              {/* Form Card themed matching Login/Portal */}
              <div className="relative bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border border-blue-800 rounded-2xl shadow-2xl p-6 sm:p-10 overflow-hidden text-white">

                {/* Watermark logo */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
                  <img
                    src="/MediSlot.png"
                    alt="MediSlot Watermark"
                    className="w-96 h-auto object-contain opacity-15 filter brightness-110 pointer-events-none"
                  />
                </div>

                <form onSubmit={handleAddDoctorSubmit} className="relative z-10 space-y-6">
                  {/* Doctor Picture Upload Box */}
                  <div className="flex items-center gap-5">
                    <label htmlFor="doc-img-input" className="cursor-pointer group">
                      <div className="w-20 h-20 rounded-2xl bg-slate-950/70 border-2 border-dashed border-blue-700/80 group-hover:border-cyan-400 flex items-center justify-center overflow-hidden transition-all backdrop-blur-md">
                        <img
                          src={docImgPreview || assets.upload_area}
                          alt="Doctor Preview"
                          className={`w-full h-full object-cover ${!docImgPreview ? 'p-4 filter brightness-150' : ''}`}
                        />
                      </div>
                    </label>
                    <input
                      type="file"
                      id="doc-img-input"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">Upload Doctor Picture</p>
                      <p className="text-xs text-cyan-300/80 mt-0.5">Recommended format: JPG/PNG, 500x500px</p>
                    </div>
                  </div>

                  {/* Form Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Doctor Name */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Doctor Name <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                      />
                    </div>

                    {/* Doctor Username */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Doctor Username <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                      />
                    </div>

                    {/* Speciality */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Speciality <span className="text-cyan-400">*</span>
                      </label>
                      <select
                        value={speciality}
                        onChange={(e) => setSpeciality(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/80 backdrop-blur-md"
                      >
                        <option value="Cardiologist" className="bg-slate-900 text-white">Cardiologist</option>
                        <option value="General physician" className="bg-slate-900 text-white">General physician</option>
                        <option value="Gynecologist" className="bg-slate-900 text-white">Gynecologist</option>
                        <option value="Dermatologist" className="bg-slate-900 text-white">Dermatologist</option>
                        <option value="Pediatricians" className="bg-slate-900 text-white">Pediatricians</option>
                        <option value="Neurologist" className="bg-slate-900 text-white">Neurologist</option>
                        <option value="Gastroenterologist" className="bg-slate-900 text-white">Gastroenterologist</option>
                      </select>
                    </div>

                    {/* Doctor Email */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Doctor Email <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                      />
                    </div>

                    {/* Education / Degree */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Education / Degree <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                      />
                    </div>

                    {/* Doctor Password */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Doctor Access Password <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                      />
                    </div>

                    {/* Experience */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Experience <span className="text-cyan-400">*</span>
                      </label>
                      <select
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/80 backdrop-blur-md"
                      >
                        <option value="1 Year" className="bg-slate-900 text-white">1 Year</option>
                        <option value="2 Years" className="bg-slate-900 text-white">2 Years</option>
                        <option value="3 Years" className="bg-slate-900 text-white">3 Years</option>
                        <option value="4 Years" className="bg-slate-900 text-white">4 Years</option>
                        <option value="5 Years" className="bg-slate-900 text-white">5 Years</option>
                        <option value="6+ Years" className="bg-slate-900 text-white">6+ Years</option>
                        <option value="10+ Years" className="bg-slate-900 text-white">10+ Years</option>
                      </select>
                    </div>

                    {/* Address Line 1 */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Clinic Address Line 1 <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={address1}
                        onChange={(e) => setAddress1(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                      />
                    </div>

                    {/* Consultation Fees */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Consultation Fees (₹) <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        type="number"
                        required
                        value={fees}
                        onChange={(e) => setFees(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                      />
                    </div>
                  </div>

                  {/* About Doctor */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                      About Doctor <span className="text-cyan-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={about}
                      onChange={(e) => setAbout(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md resize-y"
                    />
                  </div>

                  {/* Submit CTA Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={doctorLoading}
                      className="px-8 py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-cyan-900/40 hover:shadow-cyan-400/40 hover:scale-105 active:scale-95 transition-all cursor-pointer tracking-wide flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {doctorLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                          </svg>
                          <span>Registering Doctor...</span>
                        </>
                      ) : (
                        <>
                          <span>Add Doctor to Panel</span>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </form>

              </div>
            </div>
          )}

          {/* ===================================================================
              VIEW 4: DOCTORS LIST
          =================================================================== */}
          {activeTab === 'doctors-list' && (
            <div className="max-w-6xl mx-auto space-y-6 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-800/60 pb-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Doctors <span className="text-cyan-400">Directory</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-cyan-300/80 mt-1 font-medium">
                    All onboarded specialists with real-time consultation availability status
                  </p>
                </div>
                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  <button
                    onClick={() => dispatch(fetchDoctors())}
                    disabled={doctorsLoading}
                    title="Refresh doctors from API"
                    className="px-3.5 py-2.5 rounded-xl border border-blue-800 bg-slate-900/80 hover:bg-blue-900/40 text-cyan-300 hover:text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <span className={doctorsLoading ? "animate-spin" : ""}>⟳</span>
                    <span>{doctorsLoading ? 'Refreshing...' : 'Refresh'}</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('add-doctor')}
                    className="bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-cyan-900/30 hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>+</span> Add New Doctor
                  </button>
                </div>
              </div>

              {/* Loading State */}
              {doctorsLoading && displayedDoctors.length === 0 && (
                <div className="p-12 text-center bg-slate-900/60 border border-blue-800/80 rounded-2xl">
                  <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-cyan-300 text-sm font-medium">Fetching registered doctors from API...</p>
                </div>
              )}

              {/* Error Notice */}
              {doctorsError && displayedDoctors.length === 0 && (
                <div className="p-6 bg-rose-950/80 border border-rose-500/60 rounded-2xl text-rose-300 flex items-center justify-between">
                  <p className="text-sm font-medium">✕ {doctorsError}</p>
                  <button
                    onClick={() => dispatch(fetchDoctors())}
                    className="px-4 py-1.5 rounded-lg bg-rose-900 text-white text-xs font-semibold hover:bg-rose-800 transition"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Doctors Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {displayedDoctors.map((doc) => (
                  <div
                    key={doc.id || doc._id}
                    className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-blue-800/80 rounded-2xl overflow-hidden shadow-xl hover:border-cyan-400/60 hover:shadow-cyan-900/30 transition-all flex flex-col group"
                  >
                    {/* Doctor Image Container */}
                    <div className="bg-gradient-to-b from-slate-800 via-blue-950/60 to-slate-900 h-52 overflow-hidden flex items-center justify-center relative">
                      <img
                        src={doc.image || assets.doctor_icon}
                        alt={doc.name}
                        onError={(e) => {
                          e.currentTarget.src = assets.doctor_icon;
                        }}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border backdrop-blur-md ${doc.available
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                            : 'bg-rose-950/80 text-rose-300 border-rose-500/50'
                            }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${doc.available ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                              }`}
                          />
                          {doc.available ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-white text-base leading-snug group-hover:text-cyan-300 transition-colors">
                          {doc.name}
                        </h4>
                        <p className="text-xs text-cyan-300/90 mt-1 font-medium">{doc.speciality}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">{doc.degree} • {doc.experience}</p>
                      </div>

                      {/* Availability Checkbox & Fee */}
                      <div className="mt-4 pt-3 border-t border-blue-900/40 flex items-center justify-between">
                        <label className="text-xs text-gray-300 flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={doc.available}
                            onChange={() => toggleDoctorAvailability(doc.id || doc._id)}
                            className="w-4 h-4 rounded border-blue-800 bg-slate-950 text-cyan-400 focus:ring-cyan-400/30 accent-cyan-400 cursor-pointer"
                          />
                          <span>Booking Active</span>
                        </label>
                        <span className="text-xs font-bold text-cyan-300">₹{doc.fees}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
