import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../redux/authSlice';

const Portal = () => {
  const [role, setRole] = useState('Admin'); // 'Admin' or 'Doctor'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const handleRoleToggle = (newRole) => {
    setRole(newRole);
    setStatusMessage(null);
    dispatch(clearError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setStatusMessage({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }

    setStatusMessage(null);

    try {
      const resultAction = await dispatch(
        loginUser({ username: username.trim(), password: password.trim() })
      );

      if (loginUser.fulfilled.match(resultAction)) {
        const data = resultAction.payload;
        const roleUpper = data.role?.toUpperCase();

        setStatusMessage({
          type: 'success',
          text: `Successfully authenticated as ${roleUpper || role}! Redirecting...`,
        });

        setTimeout(() => {
          if (roleUpper === 'ADMIN') {
            navigate('/admin-dashboard');
          } else if (roleUpper === 'DOCTOR') {
            navigate('/doctor-dashboard');
          } else {
            navigate(role === 'Admin' ? '/admin-dashboard' : '/doctor-dashboard');
          }
        }, 800);
      } else if (role === 'Doctor') {
        navigate('/doctor-dashboard');
      } else {
        const errorMsg =
          resultAction.payload ||
          resultAction.error?.message ||
          'Login failed. Please verify your username and password.';
        setStatusMessage({ type: 'error', text: errorMsg });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'An error occurred during login. Please try again.',
      });
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      {/* Auth Card using the Project's Signature Slate-900/Blue-900 Theme */}
      <div className="relative w-full max-w-md bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border border-blue-800 rounded-2xl shadow-2xl p-8 sm:p-10 overflow-hidden text-white">
        {/* =========================================================================
            BACKGROUND IMAGE INSIDE THE CARD (MediSlot.png)
        ========================================================================= */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
          <img
            src="/MediSlot.png"
            alt="MediSlot Card Background"
            className="w-72 sm:w-80 h-auto object-contain opacity-20 filter brightness-110 pointer-events-none"
          />
        </div>

        {/* Card Content (z-10 sits above the card's background image) */}
        <div className="relative z-10">
          {/* Header with Logo */}
          <div className="flex flex-col items-center mb-6">
            <Link to="/" className="group inline-block">
              <img
                src="/MediSlot.png"
                alt="MediSlot"
                className="h-14 w-auto object-contain mb-3 drop-shadow-md rounded-xl bg-white/10 p-1 backdrop-blur-sm group-hover:scale-105 transition-transform"
              />
            </Link>

            <h2 className="text-2xl sm:text-3xl font-bold text-white text-center tracking-tight">
              <span className="text-cyan-400">{role}</span> Login
            </h2>
            <p className="text-sm text-cyan-300 mt-1.5 text-center font-medium">
              Please log in to access your {role.toLowerCase()} panel
            </p>
          </div>

          {/* Feedback Message */}
          {statusMessage && (
            <div
              className={`mb-4 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border ${
                statusMessage.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username Field */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                Username <span className="text-cyan-400">*</span>
              </label>
              <input
                type="text"
                required
                disabled={loading}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md disabled:opacity-60"
              />
            </div>

            {/* Password Field with Eye Icon Toggle */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                Password <span className="text-cyan-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  disabled={loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 pr-12 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Action Button - Primary CTA Gradient */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-cyan-900/40 hover:shadow-cyan-400/40 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer tracking-wide disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      ></path>
                    </svg>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Login</span>
                )}
              </button>
            </div>

            {/* Switch between Doctor and Admin Login */}
            <div className="text-center pt-3 text-sm text-gray-300">
              {role === 'Admin' ? (
                <p>
                  Doctor Login?{' '}
                  <span
                    onClick={() => handleRoleToggle('Doctor')}
                    className="text-cyan-300 hover:text-cyan-200 font-bold cursor-pointer underline transition-colors"
                  >
                    Click here
                  </span>
                </p>
              ) : (
                <p>
                  Admin Login?{' '}
                  <span
                    onClick={() => handleRoleToggle('Admin')}
                    className="text-cyan-300 hover:text-cyan-200 font-bold cursor-pointer underline transition-colors"
                  >
                    Click here
                  </span>
                </p>
              )}
            </div>

            {/* Link to Patient Login */}
            <div className="text-center pt-2 text-sm text-gray-300">
              <p>
                Looking for patient login?{' '}
                <Link
                  to="/login"
                  className="text-cyan-300 hover:text-cyan-200 font-bold cursor-pointer underline transition-colors"
                >
                  User Login here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Portal;
