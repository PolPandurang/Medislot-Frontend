import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-white border-t border-gray-100 text-gray-600 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 lg:px-12 pt-10 sm:pt-16 pb-8">
        {/* Main Grid: stacked on mobile, customized 3-column proportional grid on sm, md, and lg */}
        <div className="flex flex-col sm:grid sm:grid-cols-[2fr_1fr_1fr] lg:grid-cols-[3fr_1fr_1fr] gap-8 sm:gap-10 lg:gap-14 text-sm">
          {/* ----- Left Section: Logo & Description ----- */}
          <div className="flex flex-col items-start">
            <Link to="/" onClick={scrollToTop} className="inline-block mb-4 sm:mb-5">
              <img
                src="/MediSlot.png"
                alt="MediSlot Logo"
                className="w-32 sm:w-40 md:w-44 h-auto object-contain rounded-xl"
              />
            </Link>
            <p className="w-full md:w-4/5 text-gray-500 leading-relaxed text-xs sm:text-sm">
              MediSlot is your premier healthcare appointment companion. Seamlessly discover, schedule, and connect with 100+ certified specialists and trusted doctors whenever you need care.
            </p>
          </div>

          {/* ----- Center Section: Company Links ----- */}
          <div>
            <p className="text-sm sm:text-base font-semibold text-gray-800 mb-3 sm:mb-5 tracking-wide uppercase">
              Company
            </p>
            <ul className="flex flex-col gap-2 sm:gap-2.5 text-xs sm:text-sm text-gray-600">
              <li>
                <Link
                  to="/"
                  onClick={scrollToTop}
                  className="hover:text-blue-600 hover:translate-x-1 transition-all duration-200 inline-block"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors"
                  onClick={scrollToTop}
                  className="hover:text-blue-600 hover:translate-x-1 transition-all duration-200 inline-block"
                >
                  All Doctors
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  onClick={scrollToTop}
                  className="hover:text-blue-600 hover:translate-x-1 transition-all duration-200 inline-block"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  onClick={scrollToTop}
                  className="hover:text-blue-600 hover:translate-x-1 transition-all duration-200 inline-block"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/portal"
                  onClick={scrollToTop}
                  className="hover:text-blue-600 hover:translate-x-1 transition-all duration-200 inline-block font-medium text-cyan-600"
                >
                  Doctor / Admin Portal
                </Link>
              </li>
              <li>
                <span className="text-gray-400 cursor-not-allowed">
                  Privacy Policy
                </span>
              </li>
            </ul>
          </div>

          {/* ----- Right Section: Get In Touch ----- */}
          <div>
            <p className="text-sm sm:text-base font-semibold text-gray-800 mb-3 sm:mb-5 tracking-wide uppercase">
              Get in Touch
            </p>
            <ul className="flex flex-col gap-2 sm:gap-2.5 text-xs sm:text-sm text-gray-600">
              <li>
                <a
                  href="tel:+912025534000"
                  className="hover:text-blue-600 hover:translate-x-1 transition-all duration-200 inline-block"
                >
                  +91 20 2553 4000
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@medislot.com"
                  className="hover:text-blue-600 hover:translate-x-1 transition-all duration-200 inline-block break-all sm:break-normal"
                >
                  support@medislot.com
                </a>
              </li>
              <li className="text-gray-500">
                24/7 Online Doctor Booking
              </li>
            </ul>
          </div>
        </div>

        {/* ----- Copyright Divider & Text ----- */}
        <div>
          <hr className="border-gray-200 mt-10 sm:mt-14" />
          <p className="py-5 text-xs sm:text-sm text-center text-gray-500">
            Copyright © {new Date().getFullYear()} @ MediSlot - All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
