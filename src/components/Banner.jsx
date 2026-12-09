import React from 'react';
import appointment_img from '../assets/assets_frontend/appointment_img.png';
import { useNavigate } from 'react-router-dom';

const Banner = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-16">
      <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row items-center justify-between px-6 sm:px-10 md:px-14 lg:px-16">
        {/* Left side */}
        <div className="flex-1 py-8 sm:py-10 md:py-16 lg:py-20 z-10 text-center md:text-left">
          <div className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white leading-tight">
            <p>Book Appointment</p>
            <p className="mt-3 sm:mt-4 text-cyan-300">With 100+ Trusted Doctors</p>
          </div>
          <button
            onClick={() => {
              navigate('/login');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="bg-white text-slate-900 text-sm sm:text-base font-semibold px-8 py-3 rounded-full mt-6 shadow-md hover:bg-cyan-50 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            Create account
          </button>
        </div>

        {/* Right side */}
        <div className="w-full md:w-1/2 flex justify-center md:justify-end items-end self-end mt-6 md:mt-0">
          <img
            className="w-52 sm:w-64 md:w-80 lg:w-96 object-contain drop-shadow-2xl"
            src={appointment_img}
            alt="Book Appointment with Trusted Doctors"
          />
        </div>
      </div>
    </div>
  );
};

export default Banner;
