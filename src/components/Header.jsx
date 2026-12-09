import React from "react";
import { Link } from "react-router-dom";
import groupProfiles from "../assets/assets_frontend/group_profiles.png";
import headerImg from "../assets/assets_frontend/header_img.png";

const Header = () => {
  return (
    <header className="w-full py-8 md:py-12 bg-white text-gray-800">
      {/* Card container - expanded to max-w-7xl matching the site width */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row px-6 sm:px-10 md:px-14 lg:px-16 relative">
          {/* Left side */}
          <div className="md:w-1/2 flex flex-col items-center md:items-start justify-center gap-5 py-10 sm:py-14 md:py-16 lg:py-24 z-10 text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl text-white font-bold leading-tight">
              Book Appointment <br />
              <span className="text-cyan-300">With Trusted Doctors</span>
            </h1>

            <div className="flex flex-col sm:flex-row items-center gap-3 text-white text-xs sm:text-sm font-light mt-1">
              <img
                src={groupProfiles}
                alt="Group Profiles"
                className="w-28 object-contain"
              />
              <p className="text-gray-300">
                Simply browse through our extensive list of trusted doctors,
                <br className="hidden sm:inline" /> schedule your appointment hassle-free.
              </p>
            </div>

            <Link
              to="/doctors"
              className="flex items-center gap-2 bg-white px-8 py-3.5 rounded-full text-slate-900 text-sm font-semibold hover:bg-cyan-50 hover:scale-105 active:scale-95 transition-all duration-300 shadow-md mt-3 cursor-pointer"
            >
              <span>Book Appointment</span>
              <svg
                className="w-4 h-4 text-slate-900"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </Link>
          </div>

          {/* Right side: large decorative doctors image */}
          <div className="md:w-1/2 relative flex items-end justify-center md:justify-end mt-6 md:mt-0">
            <img
              src={headerImg}
              alt="Trusted Healthcare Professionals"
              className="w-full max-w-md md:max-w-none md:absolute bottom-0 h-auto object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
