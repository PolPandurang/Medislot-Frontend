
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState(null);

  const profileRef = useRef(null);
  const navigate = useNavigate();

  // Check login status
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("patientToken");

    setUser(null);
    setProfileOpen(false);
    setMenuOpen(false);

    navigate("/login");
  };

  return (
    <nav className="relative w-full bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border-b border-blue-800 shadow-md z-50">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">

        {/* Navbar */}
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center transition-transform duration-300 hover:scale-105"
          >
            <img
              src="/MediSlot.png"
              alt="MediSlot"
              className="h-10 sm:h-11 md:h-12 w-auto object-contain rounded-lg"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1.5 lg:gap-3">

            <Link
              to="/"
              className="px-3.5 py-1.5 rounded-full text-white/90 text-sm font-medium
              hover:bg-white/10 hover:text-cyan-300
              transition-all duration-300"
            >
              Home
            </Link>

            <Link
              to="/doctors"
              className="px-3.5 py-1.5 rounded-full text-white/90 text-sm font-medium
              hover:bg-white/10 hover:text-cyan-300
              transition-all duration-300"
            >
              All Doctors
            </Link>

            <Link
              to="/about"
              className="px-3.5 py-1.5 rounded-full text-white/90 text-sm font-medium
              hover:bg-white/10 hover:text-cyan-300
              transition-all duration-300"
            >
              About
            </Link>

            <Link
              to="/contact"
              className="px-3.5 py-1.5 rounded-full text-white/90 text-sm font-medium
              hover:bg-white/10 hover:text-cyan-300
              transition-all duration-300"
            >
              Contact
            </Link>

            <Link
              to="/symptom-checker"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold
              bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-indigo-500/20
              border border-cyan-400/60 text-cyan-200
              shadow-md shadow-cyan-500/20
              hover:from-cyan-400 hover:to-blue-500 hover:text-white hover:border-cyan-300 hover:scale-105
              transition-all duration-300"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-cyan-300"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2L14.2 8.8L21 11L14.2 13.2L12 20L9.8 13.2L3 11L9.8 8.8L12 2Z" />
              </svg>
              <span>AI Symptom Checker</span>
            </Link>

          </div>

          {/* =========================
              USER NOT LOGGED IN
          ========================== */}
          {!user ? (

            <Link
              to="/login"
              className="hidden md:block
              bg-gradient-to-r from-cyan-400 to-blue-500
              text-white px-5 py-2
              rounded-full text-sm font-semibold
              shadow-md shadow-cyan-900/30
              hover:shadow-cyan-400/30
              hover:scale-105
              transition-all duration-300"
            >
              Create Account
            </Link>

          ) : (

            /* =========================
               USER LOGGED IN
            ========================== */
            <div
              ref={profileRef}
              className="hidden md:block relative"
            >

              {/* Profile Button */}
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2
                px-2 py-1.5 rounded-full
                hover:bg-white/10
                transition-all duration-300"
              >

                {/* Profile Picture */}
                <img
                  src={
                    user.profilePicture ||
                    "https://ui-avatars.com/api/?name=" +
                      encodeURIComponent(user.name || "User") +
                      "&background=06b6d4&color=fff"
                  }
                  alt="Profile"
                  className="w-10 h-10 rounded-full object-cover
                  border-2 border-cyan-400"
                />

                {/* User Name */}
                <span className="text-white font-medium max-w-24 truncate">
                  {user.name || "User"}
                </span>

                {/* Arrow */}
                <span
                  className={`text-white transition-transform duration-300 ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>

              </button>

              {/* Dropdown */}
              {profileOpen && (
                <div
                  className="absolute right-0 mt-3 w-64
                  bg-white rounded-2xl
                  shadow-2xl border border-gray-100
                  overflow-hidden"
                >

                  {/* User Information */}
                  <div className="px-4 py-4 bg-gradient-to-r from-blue-50 to-cyan-50">

                    <div className="flex items-center gap-3">

                      <img
                        src={
                          user.profilePicture ||
                          "https://ui-avatars.com/api/?name=" +
                            encodeURIComponent(user.name || "User") +
                            "&background=06b6d4&color=fff"
                        }
                        alt="Profile"
                        className="w-12 h-12 rounded-full object-cover"
                      />

                      <div>
                        <p className="font-semibold text-gray-800">
                          {user.name || "User"}
                        </p>

                        <p className="text-sm text-gray-500 truncate max-w-40">
                          {user.email || ""}
                        </p>
                      </div>

                    </div>

                  </div>

                  {/* Menu Items */}
                  <div className="p-2">

                    {/* My Profile */}
                    <Link
                      to="/my-profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3
                      px-4 py-3 rounded-xl
                      text-gray-700 font-medium
                      hover:bg-blue-50 hover:text-blue-600
                      transition-all duration-200"
                    >
                      <span className="text-lg">👤</span>
                      My Profile
                    </Link>

                    {/* My Appointments */}
                    <Link
                      to="/my-appointments"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3
                      px-4 py-3 rounded-xl
                      text-gray-700 font-medium
                      hover:bg-blue-50 hover:text-blue-600
                      transition-all duration-200"
                    >
                      <span className="text-lg">📅</span>
                      My Appointments
                    </Link>

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3
                      px-4 py-3 rounded-xl
                      text-red-500 font-medium
                      hover:bg-red-50
                      transition-all duration-200"
                    >
                      <span className="text-lg">🚪</span>
                      Logout
                    </button>

                  </div>

                </div>
              )}

            </div>

          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-white text-xl
            hover:bg-white/10 rounded-lg p-1.5
            transition-all duration-300"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

        </div>

        {/* =========================
            MOBILE MENU
        ========================== */}
        {menuOpen && (
          <div className="md:hidden mt-4 pb-3 border-t border-blue-800 pt-4">

            <div className="flex flex-col gap-2">

              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-lg text-white/90 font-medium
                hover:bg-white/10 hover:text-cyan-300 transition"
              >
                Home
              </Link>

              <Link
                to="/doctors"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-lg text-white/90 font-medium
                hover:bg-white/10 hover:text-cyan-300 transition"
              >
                All Doctors
              </Link>

              <Link
                to="/about"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-lg text-white/90 font-medium
                hover:bg-white/10 hover:text-cyan-300 transition"
              >
                About
              </Link>

              <Link
                to="/contact"
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 rounded-lg text-white/90 font-medium
                hover:bg-white/10 hover:text-cyan-300 transition"
              >
                Contact
              </Link>

              <Link
                to="/symptom-checker"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg font-semibold
                bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/50 text-cyan-200
                hover:from-cyan-400 hover:to-blue-500 hover:text-white transition"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-cyan-300"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2L14.2 8.8L21 11L14.2 13.2L12 20L9.8 13.2L3 11L9.8 8.8L12 2Z" />
                </svg>
                <span>AI Symptom Checker</span>
              </Link>

              {/* Mobile User Section */}
              {user ? (

                <>
                  <div className="border-t border-blue-800 my-2"></div>

                  {/* Mobile Profile */}
                  <Link
                    to="/my-profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3
                    px-4 py-3 rounded-lg
                    text-white font-medium
                    hover:bg-white/10
                    transition"
                  >
                    <img
                      src={
                        user.profilePicture ||
                        "https://ui-avatars.com/api/?name=" +
                          encodeURIComponent(user.name || "User") +
                          "&background=06b6d4&color=fff"
                      }
                      alt="Profile"
                      className="w-9 h-9 rounded-full"
                    />

                    <span>{user.name || "My Profile"}</span>
                  </Link>

                  <Link
                    to="/my-appointments"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-3 rounded-lg
                    text-white/90 font-medium
                    hover:bg-white/10 hover:text-cyan-300
                    transition"
                  >
                    📅 My Appointments
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3
                    rounded-lg text-red-300 font-medium
                    hover:bg-red-500/10
                    transition"
                  >
                    🚪 Logout
                  </button>
                </>

              ) : (

                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full text-center
                  bg-gradient-to-r from-cyan-400 to-blue-500
                  text-white px-5 py-3
                  rounded-full font-semibold
                  shadow-md hover:shadow-lg
                  transition-all duration-300"
                >
                  Create Account
                </Link>

              )}

            </div>
          </div>
        )}

      </div>
    </nav>
  );
};

export default Navbar;

