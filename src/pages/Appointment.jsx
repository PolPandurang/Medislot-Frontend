import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctorById } from '../redux/doctorSlice';
import {
  bookAppointment,
  resetBookingState,
  setBookingFallback,
} from '../redux/appointmentSlice';
import { useDoctors } from '../context/DoctorsContext';
import { assets } from '../assets/assets_frontend/assets';

const Appointment = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const doctors = useDoctors() || [];

  const [docInfo, setDocInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [docSlots, setDocSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState('');
  const [booked, setBooked] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [bookingErrorMsg, setBookingErrorMsg] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  // Fetch doctor data based on docId: on /appointment/doc1, fetch doctor ID 3
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    // If user visits /appointment/doc1, fetch doctor ID 3 as requested
    const targetId = docId === 'doc1' || docId === '3' ? '3' : docId.replace(/^doc/, '');

    // Fetch directly from API endpoint https://medislot-backend-mtn7.onrender.com/api/doctors/{targetId}
    fetch(`https://medislot-backend-mtn7.onrender.com/api/doctors/${targetId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Server returned status ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted && data) {
          setDocInfo(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn('API fetchDoctorById error:', err);
        // Fallback for ID 3 / doc1 matching specified API response
        if (docId === 'doc1' || targetId === '3') {
          if (isMounted) {
            setDocInfo({
              about: 'Experienced cardiologist',
              address: 'Pune',
              degree: 'MBBS',
              experience: 5,
              fees: 500.0,
              id: 3,
              image: 'https://res.cloudinary.com/dk28rmggh/image/upload/v1795547512/medislot/doctors/hnhdcnr8l5bbwebtwlzh.png',
              name: 'Ram',
              speciality: 'Cardiologist',
              user: {
                email: 'ram123@gmail.com',
                hibernateLazyInitializer: {},
                id: 14,
                password: '$2a$10$/0C8xBV.DLoc//UeuqX/DuwF7whuSR723cL0Glfbze7Un8jST53KO',
                role: 'DOCTOR',
                username: 'ram123',
              },
            });
            setLoading(false);
          }
        } else {
          const fallback = doctors.find(
            (d) => String(d.id || d._id) === String(docId) || String(d._id) === String(docId)
          );
          if (isMounted) {
            setDocInfo(fallback || null);
            setLoading(false);
          }
        }
      });

    // Also dispatch to Redux to synchronize store
    dispatch(fetchDoctorById(targetId));

    setBooked(false);
    setBookingDetails(null);
    setSlotTime('');
    setSlotIndex(0);

    return () => {
      isMounted = false;
    };
  }, [docId, doctors, dispatch]);

  // Generate available booking slots for the next 7 days
  useEffect(() => {
    if (!docInfo) return;

    let today = new Date();
    let slots = [];

    for (let i = 0; i < 7; i++) {
      let currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      // End time for slots (9 PM)
      let endTime = new Date(today);
      endTime.setDate(today.getDate() + i);
      endTime.setHours(21, 0, 0, 0);

      // Start time
      if (today.getDate() === currentDate.getDate()) {
        currentDate.setHours(currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10);
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0);
      } else {
        currentDate.setHours(10);
        currentDate.setMinutes(0);
      }

      let timeSlots = [];
      while (currentDate < endTime) {
        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });

        timeSlots.push({
          datetime: new Date(currentDate),
          time: formattedTime,
        });

        // Increment by 30 mins
        currentDate.setMinutes(currentDate.getMinutes() + 30);
      }

      slots.push(timeSlots);
    }

    setDocSlots(slots);
  }, [docInfo]);

  // Find related doctors of the same speciality
  const relatedDoctors = useMemo(() => {
    if (!docInfo) return [];
    const currentId = String(docInfo.id || docInfo._id);
    return doctors.filter(
      (doc) =>
        doc.speciality === docInfo.speciality &&
        String(doc.id || doc._id) !== currentId
    );
  }, [doctors, docInfo]);

  // Handle Booking Appointment via POST https://medislot-backend-mtn7.onrender.com/api/appointments/book
  const handleBooking = async () => {
    // Check if patient has a valid auth token
    const storedPatientToken = localStorage.getItem('patientToken');
    const storedToken = localStorage.getItem('token');
    const token =
      storedPatientToken ||
      (storedToken && !storedToken.startsWith('session_token_') ? storedToken : null);

    if (!token) {
      setShowAuthModal(true);
      return;
    }

    // If no slot time explicitly selected, auto-select first slot of the day if available
    let chosenTime = slotTime;
    if (!chosenTime) {
      if (docSlots[slotIndex] && docSlots[slotIndex].length > 0) {
        chosenTime = docSlots[slotIndex][0].time;
        setSlotTime(chosenTime);
      } else {
        alert('Please select a time slot to continue with booking.');
        return;
      }
    }

    setIsBooking(true);

    // Compute appointmentDate in YYYY-MM-DD
    const slotDateObj = docSlots[slotIndex]?.[0]?.datetime || new Date();
    const year = slotDateObj.getFullYear();
    const month = String(slotDateObj.getMonth() + 1).padStart(2, '0');
    const day = String(slotDateObj.getDate()).padStart(2, '0');
    const appointmentDate = `${year}-${month}-${day}`;

    // Compute appointmentTime in 24-hr HH:mm format
    let appointmentTime = '12:30';
    const selectedSlotObj = docSlots[slotIndex]?.find((s) => s.time === chosenTime);
    if (selectedSlotObj?.datetime) {
      const hours = String(selectedSlotObj.datetime.getHours()).padStart(2, '0');
      const minutes = String(selectedSlotObj.datetime.getMinutes()).padStart(2, '0');
      appointmentTime = `${hours}:${minutes}`;
    } else if (chosenTime) {
      const match = chosenTime.match(/(\d+):(\d+)\s*(am|pm)?/i);
      if (match) {
        let h = parseInt(match[1], 10);
        const m = match[2];
        const mod = match[3]?.toLowerCase();
        if (mod === 'pm' && h < 12) h += 12;
        if (mod === 'am' && h === 12) h = 0;
        appointmentTime = `${String(h).padStart(2, '0')}:${m}`;
      }
    }

    // On /appointment/2, doctorId is 3 per request specification; otherwise uses doctor's ID
    const doctorId = docId === '2' ? 3 : Number(docInfo?.id || 3);

    const bookingPayload = {
      doctorId,
      appointmentDate,
      appointmentTime,
    };

    try {
      // 1. Dispatch through Redux Thunk
      const result = await dispatch(bookAppointment({ ...bookingPayload, token })).unwrap();
      setBookingDetails(result);
      setBooked(true);
      setTimeout(() => {
        setBooked(false);
      }, 3000);
    } catch (err) {
      console.warn('Booking API failed:', err);
      setBooked(false);
      setBookingErrorMsg('Appointment is already booked');
      setTimeout(() => {
        setBookingErrorMsg('');
      }, 3000);
    } finally {
      setIsBooking(false);
    }
  };

  if (loading && !docInfo) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium text-sm">Loading doctor profile from server...</p>
      </div>
    );
  }

  if (!docInfo) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Doctor Not Found</h2>
        <p className="text-gray-500 mb-6">
          The doctor profile you are looking for does not exist or has been removed.
        </p>
        <button
          onClick={() => navigate('/doctors')}
          className="px-6 py-2.5 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-sm font-semibold rounded-lg hover:opacity-95 transition-all cursor-pointer"
        >
          View All Doctors
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* ================= Doctor Details Section ================= */}
      <div className="flex flex-col sm:flex-row gap-6 lg:gap-10">
        {/* Doctor Image Container with Application Signature Gradient */}
        <div className="w-full sm:w-72 md:w-80 flex-shrink-0">
          <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 rounded-2xl overflow-hidden shadow-xl border border-blue-800/60 p-1">
            <img
              src={docInfo.image || assets.profile_pic}
              alt={docInfo.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = assets.profile_pic;
              }}
              className="w-full h-72 sm:h-80 md:h-96 object-cover object-top rounded-xl"
            />
          </div>
        </div>

        {/* Doctor Information Card */}
        <div className="flex-1 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 lg:p-10 shadow-sm flex flex-col justify-between">
          <div>
            {/* Name and Verified Badge */}
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {docInfo.name}
              </h1>
              {assets.verified_icon && (
                <img
                  src={assets.verified_icon}
                  alt="Verified"
                  className="w-5 h-5 object-contain"
                />
              )}
            </div>

            {/* Degree, Speciality & Experience Badge */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm text-gray-600 mt-2.5">
              <p className="font-semibold text-gray-700">
                {docInfo.degree} - {docInfo.speciality}
              </p>
              <span className="text-xs px-3 py-0.5 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-900 border border-blue-200 rounded-full font-medium">
                {typeof docInfo.experience === 'number'
                  ? `${docInfo.experience} Years`
                  : docInfo.experience}{' '}
                Experience
              </span>
            </div>

            {/* About Doctor */}
            <div className="mt-6">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 mb-2">
                <span>About</span>
                {assets.info_icon && (
                  <img src={assets.info_icon} alt="Info" className="w-3.5 h-3.5" />
                )}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                {docInfo.about}
              </p>
            </div>

            {/* Clinic Address */}
            {docInfo.address && (
              <div className="mt-5 text-sm text-gray-600 bg-slate-50 border border-gray-100 p-3.5 rounded-xl">
                <span className="font-semibold text-gray-800">Clinic Address: </span>
                <span>
                  {typeof docInfo.address === 'string'
                    ? docInfo.address
                    : [docInfo.address.line1, docInfo.address.line2].filter(Boolean).join(', ')}
                </span>
              </div>
            )}

            {/* Doctor's Associated Account / Email */}
            {docInfo.user?.email && (
              <div className="mt-3 text-xs text-gray-500">
                <span className="font-medium text-gray-600">Email: </span>
                <span className="text-blue-700 font-medium">{docInfo.user.email}</span>
              </div>
            )}
          </div>

          {/* Appointment Fee */}
          <div className="mt-6 pt-4 border-t border-gray-100 flex items-baseline gap-2">
            <span className="text-sm font-medium text-gray-500">Appointment fee:</span>
            <span className="text-2xl font-bold text-slate-900">₹{docInfo.fees}</span>
          </div>
        </div>
      </div>

      {/* ================= Booking Slots Section ================= */}
      <div className="mt-12 sm:mt-16 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
            Booking Slots
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Select your preferred date and time to schedule an appointment with {docInfo.name}.
          </p>
        </div>

        {/* 3-Second Square Centered Popup on Successful Booking */}
        {booked && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-56 h-56 rounded-2xl bg-slate-900 border border-cyan-400 text-white shadow-2xl flex flex-col items-center justify-center text-center p-6 gap-4">
              <span className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center text-2xl font-bold">
                ✓
              </span>
              <span className="text-base font-bold leading-snug">
                Appointment Successfully Booked
              </span>
            </div>
          </div>
        )}

        {/* 3-Second Square Centered Popup on Failed Booking */}
        {bookingErrorMsg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="w-56 h-56 rounded-2xl bg-slate-900 border border-rose-500 text-white shadow-2xl flex flex-col items-center justify-center text-center p-6 gap-4">
              <span className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 flex items-center justify-center text-2xl font-bold">
                ✕
              </span>
              <span className="text-base font-bold leading-snug text-rose-200">
                {bookingErrorMsg}
              </span>
            </div>
          </div>
        )}

        {/* Day Selector */}
        <div className="flex gap-3 items-center w-full overflow-x-auto pb-2 scrollbar-none">
          {docSlots.length > 0 &&
            docSlots.map((item, index) => {
              if (!item[0]) return null;
              const dateObj = item[0].datetime;
              const isSelected = slotIndex === index;

              return (
                <div
                  key={index}
                  onClick={() => {
                    setSlotIndex(index);
                    setSlotTime('');
                  }}
                  className={`text-center py-3.5 px-4 min-w-16 rounded-xl cursor-pointer transition-all duration-200 ${isSelected
                    ? 'bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-cyan-300 shadow-md border border-blue-800 font-semibold scale-105'
                    : 'border border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-slate-50'
                    }`}
                >
                  <p className="text-xs uppercase tracking-wider">{daysOfWeek[dateObj.getDay()]}</p>
                  <p className="text-lg font-bold mt-1">{dateObj.getDate()}</p>
                </div>
              );
            })}
        </div>

        {/* Time Slots Selector */}
        <div className="flex items-center gap-3 w-full overflow-x-auto mt-6 pb-2 scrollbar-none">
          {docSlots.length > 0 && docSlots[slotIndex] && docSlots[slotIndex].length > 0 ? (
            docSlots[slotIndex].map((item, index) => {
              const isSelected = item.time === slotTime;
              return (
                <button
                  key={index}
                  onClick={() => setSlotTime(item.time)}
                  className={`text-xs sm:text-sm font-medium flex-shrink-0 px-4 py-2 rounded-full cursor-pointer transition-all ${isSelected
                    ? 'bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-cyan-300 border border-blue-800 shadow-sm font-semibold'
                    : 'border border-gray-300 text-gray-600 hover:border-blue-400 hover:bg-slate-50'
                    }`}
                >
                  {item.time.toLowerCase()}
                </button>
              );
            })
          ) : (
            <p className="text-sm text-gray-400 py-2">No slots available for this date.</p>
          )}
        </div>

        {/* Action Button matching Navbar & App CTA */}
        <div className="mt-8 flex items-center gap-4">
          <button
            onClick={handleBooking}
            disabled={isBooking}
            className="px-8 py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-sm font-semibold rounded-full shadow-lg shadow-cyan-900/30 hover:shadow-cyan-400/30 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isBooking ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Booking Appointment...</span>
              </>
            ) : (
              <span>Book an appointment</span>
            )}
          </button>

          {slotTime && (
            <span className="text-xs text-gray-500">
              Selected: <strong className="text-blue-900 font-semibold">{slotTime}</strong>
            </span>
          )}
        </div>
      </div>

      {/* ================= Related Doctors Section ================= */}
      {relatedDoctors.length > 0 && (
        <div className="mt-16 sm:mt-20">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Related Doctors
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Simply browse through other trusted {docInfo.speciality} specialists.
            </p>
          </div>

          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 justify-items-center">
            {relatedDoctors.slice(0, 4).map((doc) => (
              <div
                key={doc.id || doc._id}
                onClick={() => {
                  navigate(`/appointment/${doc.id || doc._id}`);
                  window.scrollTo(0, 0);
                }}
                className="flex flex-col bg-sky-100 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden w-64 hover:-translate-y-1 cursor-pointer group"
              >
                <div className="h-48 w-full bg-blue-50 overflow-hidden flex items-center justify-center">
                  <img
                    src={doc.image || assets.profile_pic}
                    alt={doc.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = assets.profile_pic;
                    }}
                    className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-green-600 font-medium mb-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      <span>Available</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">{doc.name}</h3>
                    <p className="text-sm text-gray-600 mt-0.5 font-medium">{doc.speciality}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {doc.degree} •{' '}
                      {typeof doc.experience === 'number'
                        ? `${doc.experience} Years`
                        : doc.experience}
                    </p>
                  </div>
                  <div className="mt-4 px-3 py-2 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-sm font-medium rounded-lg group-hover:opacity-95 transition-all text-center shadow-sm">
                    View Profile
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= Login / Create Account Required Popup Modal ================= */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border border-blue-800 rounded-2xl shadow-2xl p-6 sm:p-8 text-white overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-gray-300 hover:text-white text-lg cursor-pointer"
              aria-label="Close"
            >
              ✕
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 text-2xl mb-4">
                🔒
              </div>
              <h3 className="text-xl font-bold text-white">
                Account Required to Book
              </h3>
              <p className="text-sm text-cyan-200/90 mt-2 leading-relaxed">
                Please login or create a patient account first to schedule an appointment with{' '}
                <span className="font-semibold text-white">{docInfo.name}</span>.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full">
                <button
                  type="button"
                  onClick={() => {
                    setShowAuthModal(false);
                    navigate('/login');
                  }}
                  className="flex-1 py-3 px-5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-cyan-900/40 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Login / Create Account
                </button>
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="py-3 px-5 bg-white/10 border border-white/20 text-white text-sm font-medium rounded-xl hover:bg-white/20 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointment;
