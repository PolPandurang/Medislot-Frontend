import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyAppointments, cancelAppointment } from '../redux/appointmentSlice';
import { useDoctors } from '../context/DoctorsContext';
import { assets, doctors as allDoctors } from '../assets/assets_frontend/assets';

// Helper to normalize backend status into UI category
const getFilterCategory = (status) => {
  const s = (status || '').toUpperCase();
  if (s === 'PENDING' || s === 'UPCOMING' || s === 'CONFIRMED') return 'Upcoming';
  if (s === 'COMPLETED') return 'Completed';
  if (s === 'CANCELLED' || s === 'REJECTED') return 'Cancelled';
  return 'Upcoming';
};

const MyAppointment = () => {
  const dispatch = useDispatch();
  const contextDoctors = useDoctors();
  const doctorsList = contextDoctors && contextDoctors.length > 0 ? contextDoctors : allDoctors;

  const {
    myAppointments,
    myAppointmentsLoading,
    myAppointmentsError,
    cancelLoadingId,
  } = useSelector((state) => state.appointment);

  // Local overrides (e.g., if user clicks Cancel on a card)
  const [localStatusOverrides, setLocalStatusOverrides] = useState({});

  const [activeFilter, setActiveFilter] = useState('All');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    dispatch(fetchMyAppointments());
  }, [dispatch]);

  // Normalize API appointments to UI format enriched with doctor details
  const appointments = useMemo(() => {
    if (myAppointments && myAppointments.length > 0) {
      return myAppointments.map((apt) => {
        const matchedDoc = doctorsList.find(
          (d) => Number(d.id) === Number(apt.doctorId) || String(d._id) === String(apt.doctorId)
        );
        const currentStatus = localStatusOverrides[apt.id] || apt.status || 'PENDING';

        return {
          id: apt.id,
          docId: apt.doctorId || matchedDoc?.id || matchedDoc?._id || '1',
          doctor: {
            _id: String(apt.doctorId),
            name: apt.doctorName || matchedDoc?.name || `Doctor #${apt.doctorId}`,
            speciality: matchedDoc?.speciality || 'Specialist',
            image: matchedDoc?.image || assets.profile_pic,
            fees: apt.amount || matchedDoc?.fees || 500,
          },
          patientName: apt.patientName || 'Patient',
          slotDate: apt.appointmentDate,
          slotTime: apt.appointmentTime,
          clinicAddress: {
            line1:
              typeof matchedDoc?.address === 'string'
                ? matchedDoc.address
                : matchedDoc?.address?.line1 || 'MediSlot Clinic',
            line2:
              typeof matchedDoc?.address === 'string'
                ? 'Maharashtra, India'
                : matchedDoc?.address?.line2 || 'Pune, Maharashtra',
          },
          fees: apt.amount || 500,
          status: currentStatus,
          category: getFilterCategory(currentStatus),
        };
      });
    }
    return [];
  }, [myAppointments, doctorsList, localStatusOverrides]);

  // Show temporary toast notification
  const showToast = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  // Cancel an appointment via PUT /api/appointments/:id/cancel
  const handleCancelAppointment = async (id) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await dispatch(cancelAppointment({ id })).unwrap();
        showToast('Appointment cancelled successfully.', 'info');
      } catch (err) {
        showToast(typeof err === 'string' ? err : 'Failed to cancel appointment.', 'info');
      }
    }
  };

  // Complete Payment simulation
  const handlePayOnline = (method) => {
    if (!selectedPaymentApt) return;
    setPaidIds((prev) => ({ ...prev, [selectedPaymentApt.id]: true }));
    showToast(`Payment of ₹${selectedPaymentApt.fees} via ${method} successful!`);
    setSelectedPaymentApt(null);
  };

  // Filtered appointments list
  const filteredAppointments = appointments.filter((apt) => {
    if (activeFilter === 'All') return true;
    return apt.category === activeFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-2xl border text-sm flex items-center gap-3 transition-all duration-300 animate-bounce ${notification.type === 'info'
            ? 'bg-amber-50 border-amber-300 text-amber-900'
            : 'bg-slate-900 border-cyan-400 text-white'
            }`}
        >
          <span className="text-lg">
            {notification.type === 'info' ? '⚠️' : '✅'}
          </span>
          <span className="font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Title Header */}
      <div className="text-center text-2xl sm:text-3xl text-gray-500 font-medium tracking-wide mb-8">
        <p>
          MY <span className="text-gray-800 font-bold">APPOINTMENTS</span>
        </p>
      </div>

      {/* Filter Tabs & Refresh / Book CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-gray-200">
          {['All', 'Upcoming', 'Completed', 'Cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${activeFilter === tab
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-gray-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              {tab} (
              {tab === 'All'
                ? appointments.length
                : appointments.filter((a) => a.category === tab).length}
              )
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => dispatch(fetchMyAppointments())}
            disabled={myAppointmentsLoading}
            className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-slate-700 text-xs sm:text-sm font-semibold transition cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
          >
            <span className={myAppointmentsLoading ? 'animate-spin' : ''}>⟳</span>
            <span>{myAppointmentsLoading ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md hover:shadow-cyan-400/30 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <span>➕</span> Book New Appointment
          </Link>
        </div>
      </div>

      {/* Loading Indicator */}
      {myAppointmentsLoading && appointments.length === 0 && (
        <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center shadow-sm">
          <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm font-medium text-gray-600">Loading your appointments from server...</p>
        </div>
      )}

      {/* Error Alert */}
      {myAppointmentsError && appointments.length === 0 && !myAppointmentsLoading && (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center shadow-sm mb-6">
          <p className="text-sm font-semibold text-rose-800 mb-3">✕ {myAppointmentsError}</p>
          <button
            onClick={() => dispatch(fetchMyAppointments())}
            className="px-5 py-2 bg-rose-600 text-white text-xs font-semibold rounded-xl hover:bg-rose-700 transition cursor-pointer"
          >
            Retry Fetching Appointments
          </button>
        </div>
      )}

      {/* Appointments List */}
      <div className="space-y-5">
        {!myAppointmentsLoading && filteredAppointments.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
              📅
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">
              No {activeFilter !== 'All' ? activeFilter : ''} Appointments Found
            </h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
              You do not have any {activeFilter.toLowerCase()} medical appointments scheduled.
            </p>
            <Link
              to="/doctors"
              className="inline-block px-6 py-2.5 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-sm font-semibold rounded-full hover:opacity-90 transition"
            >
              Find Doctors & Book
            </Link>
          </div>
        ) : (
          filteredAppointments.map((item) => {
            const upperStatus = (item.status || '').toUpperCase();
            return (
              <div
                key={item.id}
                className="bg-white border border-gray-200/90 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Doctor Info & Image */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 w-full md:w-auto">
                  {/* Doctor Avatar */}
                  <div className="relative">
                    <img
                      src={item.doctor.image || assets.profile_pic}
                      alt={item.doctor.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assets.profile_pic;
                      }}
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover object-top bg-blue-50/80 border border-blue-100 shadow-sm"
                    />
                    <span
                      className={`absolute -top-2 -left-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full border shadow-sm uppercase ${upperStatus === 'PENDING' || upperStatus === 'UPCOMING'
                        ? 'bg-amber-50 text-amber-700 border-amber-300'
                        : upperStatus === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex-1 text-center sm:text-left space-y-1.5">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <Link
                        to={`/appointment/${item.docId}`}
                        className="text-lg sm:text-xl font-bold text-gray-900 hover:text-blue-600 transition"
                      >
                        {item.doctor.name}
                      </Link>
                      {assets.verified_icon && (
                        <img
                          src={assets.verified_icon}
                          alt="Verified"
                          className="w-4 h-4"
                          title="Verified Specialist"
                        />
                      )}
                      <span className="text-[11px] text-gray-400 font-medium">
                        (Booking #{item.id})
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-cyan-700 font-semibold bg-cyan-50 inline-block px-2.5 py-0.5 rounded-md">
                      {item.doctor.speciality}
                    </p>

                    {/* Clinic Address */}
                    <div className="pt-1 text-xs text-gray-500 leading-relaxed">
                      <p className="font-semibold text-gray-700">Clinic Location:</p>
                      <p>{item.clinicAddress.line1}</p>
                    </div>

                    {/* Date & Time Badge */}
                    <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-800 font-semibold border border-gray-200">
                        🗓️ {item.slotDate}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-800 font-semibold border border-gray-200">
                        ⏰ {item.slotTime}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                        ₹{item.fees}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons Column */}
                <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-48 self-stretch md:self-center justify-center pt-4 md:pt-0 border-t md:border-t-0 border-gray-100">
                  {/* Cancel / Rebook Actions */}
                  {item.category === 'Upcoming' && (
                    <button
                      onClick={() => handleCancelAppointment(item.id)}
                      disabled={cancelLoadingId === item.id}
                      className="w-full py-2.5 px-4 border border-rose-300 text-rose-600 rounded-xl text-xs sm:text-sm font-semibold hover:bg-rose-50 active:bg-rose-100 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {cancelLoadingId === item.id ? 'Cancelling...' : 'Cancel Appointment'}
                    </button>
                  )}

                  {item.category === 'Completed' && (
                    <Link
                      to={`/appointment/${item.docId}`}
                      className="w-full py-2.5 px-4 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl text-center text-xs sm:text-sm font-semibold hover:bg-blue-100 transition"
                    >
                      Book Follow-up
                    </Link>
                  )}

                  {item.category === 'Cancelled' && (
                    <div className="space-y-2">
                      <div className="w-full py-2 px-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-center text-xs font-semibold uppercase">
                        ✕ {item.status}
                      </div>
                      <Link
                        to={`/appointment/${item.docId}`}
                        className="block w-full py-2 px-3 bg-slate-900 text-white rounded-xl text-center text-xs font-semibold hover:bg-slate-800 transition"
                      >
                        Rebook Slot
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MyAppointment;
