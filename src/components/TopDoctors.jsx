import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchDoctors } from "../redux/doctorSlice";
import { assets } from "../assets/assets_frontend/assets";

/** Card for a single doctor */
const DoctorCard = ({ doctor }) => {
  const docId = doctor.id || doctor._id;
  const experienceText =
    typeof doctor.experience === "number"
      ? `${doctor.experience} Years`
      : doctor.experience || "Experienced";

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
          <p className="text-sm text-gray-600 mt-1 font-medium">{doctor.speciality}</p>
          <p className="text-xs text-gray-500 mt-1">
            {doctor.degree} • {experienceText}
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-900">₹{doctor.fees || 500}</span>
          <span className="px-3 py-1.5 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-xs font-medium rounded-lg group-hover:opacity-95 transition-all text-center shadow-sm">
            Book Visit
          </span>
        </div>
      </div>
    </Link>
  );
};

const TopDoctors = () => {
  const dispatch = useDispatch();
  const { doctorsList, doctorsLoading, doctorsError } = useSelector((state) => state.doctor);

  useEffect(() => {
    dispatch(fetchDoctors());
  }, [dispatch]);

  const doctors = Array.isArray(doctorsList) ? doctorsList : [];

  return (
    <section className="w-full py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center mb-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">
            Top Doctors to Book
          </h2>
          <p className="text-center text-gray-600 max-w-md">
            Choose a specialist from our verified panel and schedule your appointment today.
          </p>
        </div>

        {doctorsLoading && doctors.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-sm text-gray-500">Loading verified doctors from API...</p>
          </div>
        ) : doctors.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-10 px-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-sm font-medium text-gray-600 mb-3">
              {doctorsError
                ? `Unable to load doctors from server: ${doctorsError}`
                : "No doctors available right now."}
            </p>
            <button
              type="button"
              onClick={() => dispatch(fetchDoctors())}
              className="px-5 py-2 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-xs font-semibold rounded-lg hover:opacity-95 transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 justify-items-center">
            {doctors.slice(0, 10).map((doc) => (
              <DoctorCard key={doc.id || doc._id} doctor={doc} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default TopDoctors;
