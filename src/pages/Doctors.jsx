import React, { useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDoctors } from '../context/DoctorsContext';
import { assets } from '../assets/assets_frontend/assets';

/** Helper to slugify a speciality string for URL */
const toSlug = (text) => text.trim().toLowerCase().replace(/\s+/g, '-');

/** Helper to normalize names for resilient comparison */
const normalize = (str) => (str ? str.toLowerCase().replace(/[\s-]+/g, '') : '');

/** Doctor Card Component - matching the Home page format */
const DoctorCard = ({ doctor }) => {
  const docId = doctor.id || doctor._id;
  const experienceText =
    typeof doctor.experience === 'number'
      ? `${doctor.experience} Years`
      : doctor.experience || 'Experienced';

  return (
    <Link
      to={`/appointment/${docId}`}
      className="flex flex-col bg-sky-100 rounded-xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden w-64 cursor-pointer group"
    >
      <div className="h-48 w-full bg-blue-50 overflow-hidden flex items-center justify-center">
        <img
          src={doctor.image || assets.profile_pic}
          alt={doctor.name}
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
          <h3 className="text-lg font-semibold text-gray-800">{doctor.name}</h3>
          <p className="text-sm text-gray-600 mt-0.5 font-medium">{doctor.speciality}</p>
          <p className="text-xs text-gray-500 mt-1">
            {doctor.degree} • {experienceText}
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-900">₹{doctor.fees || 500}</span>
          <span className="px-3 py-1.5 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-xs font-medium rounded-lg group-hover:opacity-95 transition-all text-center shadow-sm">
            View Profile
          </span>
        </div>
      </div>
    </Link>
  );
};

const Doctors = () => {
  const { speciality } = useParams();
  const navigate = useNavigate();
  const doctors = useDoctors() || [];

  // Always scroll to top when page loads or speciality filter changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [speciality]);

  // Derive unique specialities dynamically from all doctors
  const dynamicSpecialities = useMemo(() => {
    const seen = new Map();
    doctors.forEach((doc) => {
      if (doc.speciality && doc.speciality.trim()) {
        const key = normalize(doc.speciality);
        if (!seen.has(key)) {
          seen.set(key, doc.speciality.trim());
        }
      }
    });
    return Array.from(seen.values());
  }, [doctors]);

  // Filter doctors based on URL param
  const filteredDoctors = useMemo(() => {
    if (!speciality) return doctors;
    const normalizedParam = normalize(speciality);
    return doctors.filter((doc) => normalize(doc.speciality) === normalizedParam);
  }, [doctors, speciality]);

  // Handle clicking a filter
  const handleFilterClick = (specName) => {
    if (!specName) {
      navigate('/doctors');
      return;
    }
    const currentSlug = speciality ? toSlug(speciality) : '';
    const targetSlug = toSlug(specName);

    // If clicking already active filter, clear it
    if (currentSlug === targetSlug) {
      navigate('/doctors');
    } else {
      navigate(`/doctors/${targetSlug}`);
    }
  };

  const isFilterActive = (specName) => {
    if (!speciality) return false;
    return normalize(speciality) === normalize(specName);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header text */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Browse through the doctors specialist
        </h1>
        <p className="text-sm text-gray-600 mt-1.5">
          Select a speciality to filter doctors or view all available healthcare specialists.
        </p>
      </div>

      {/* Main Container: Sidebar filters + Doctor cards grid */}
      <div className="flex flex-col sm:flex-row items-start gap-6 lg:gap-10">
        {/* Filters Sidebar */}
        <div className="w-full sm:w-56 md:w-64 flex-shrink-0">
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Specialities
            </h2>

            {/* All Doctors Button */}
            <button
              onClick={() => handleFilterClick(null)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm transition-all mb-2 cursor-pointer ${!speciality
                ? 'bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-cyan-300 border border-blue-800 shadow-md font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
                }`}
            >
              All Doctors ({doctors.length})
            </button>

            {/* Speciality List (Dynamic from doctors) */}
            <div className="flex flex-wrap sm:flex-col gap-1.5 sm:gap-2">
              {dynamicSpecialities.map((specName) => {
                const active = isFilterActive(specName);
                const count = doctors.filter(
                  (d) => normalize(d.speciality) === normalize(specName)
                ).length;

                return (
                  <button
                    key={specName}
                    onClick={() => handleFilterClick(specName)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm transition-all cursor-pointer flex items-center justify-between ${active
                      ? 'bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-cyan-300 border border-blue-800 shadow-md font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                      }`}
                  >
                    <span>{specName}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${active
                        ? 'bg-blue-800/80 text-cyan-300'
                        : 'bg-gray-100 text-gray-500'
                        }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Doctors Grid */}
        <div className="flex-1 w-full">
          {filteredDoctors.length > 0 ? (
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 justify-items-center sm:justify-items-start">
              {filteredDoctors.map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
              <p className="text-lg font-medium text-gray-700">
                No doctors found for this speciality.
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Try selecting another speciality or view all doctors.
              </p>
              <button
                onClick={() => navigate('/doctors')}
                className="mt-5 px-6 py-2.5 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-sm font-semibold rounded-lg hover:opacity-95 transition-all cursor-pointer shadow-md"
              >
                View All Doctors
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
