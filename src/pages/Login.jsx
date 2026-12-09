import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser, clearError } from '../redux/authSlice';

const Login = () => {
  const [state, setState] = useState('Login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [state, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    try {
      if (state === 'Sign Up') {
        await dispatch(registerUser({ username, email, password })).unwrap();
      } else {
        await dispatch(loginUser({ username, password })).unwrap();
      }
      // Redirect to home page and refresh navbar state
      navigate('/');
      window.location.reload();
    } catch (err) {
      // Error is handled and displayed via Redux state
      console.error('Auth error:', err);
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
            <img
              src="/MediSlot.png"
              alt="MediSlot"
              className="h-14 w-auto object-contain mb-3 drop-shadow-md rounded-xl bg-white/10 p-1 backdrop-blur-sm"
            />
            <h2 className="text-2xl sm:text-3xl font-bold text-white text-center tracking-tight">
              {state === 'Sign Up' ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-sm text-cyan-300 mt-1.5 text-center font-medium">
              {state === 'Sign Up'
                ? 'Please sign up to book appointment'
                : 'Please log in to book appointment'}
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-medium text-center">
              ✕ {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username (Both Login and Sign Up) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                Username <span className="text-cyan-400">*</span>
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
              />
            </div>

            {/* Email Address (Sign Up only) */}
            {state === 'Sign Up' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                  Email Address <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                />
              </div>
            )}

            {/* Password with Eye Icon Toggle */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                Password <span className="text-cyan-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 pr-12 rounded-xl border border-blue-800/80 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:border-cyan-400 transition-all bg-slate-950/60 backdrop-blur-md"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-black hover:text-gray-800 transition-colors cursor-pointer"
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
                className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-cyan-900/40 hover:shadow-cyan-400/40 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer tracking-wide flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{state === 'Sign Up' ? 'Creating account...' : 'Logging in...'}</span>
                  </>
                ) : (
                  <span>{state === 'Sign Up' ? 'Create account' : 'Login'}</span>
                )}
              </button>
            </div>

            {/* Toggle between Login and Sign Up */}
            <div className="text-center pt-3 text-sm text-gray-300">
              {state === 'Sign Up' ? (
                <p>
                  Already have an account?{' '}
                  <span
                    onClick={() => setState('Login')}
                    className="text-cyan-300 hover:text-cyan-200 font-bold cursor-pointer underline transition-colors"
                  >
                    Login here
                  </span>
                </p>
              ) : (
                <p>
                  Don't have an account?{' '}
                  <span
                    onClick={() => setState('Sign Up')}
                    className="text-cyan-300 hover:text-cyan-200 font-bold cursor-pointer underline transition-colors"
                  >
                    Create account
                  </span>
                </p>
              )}
            </div>

            {/* Portal Link */}
            <div className="pt-3 border-t border-blue-800/50 text-center text-xs text-gray-300">
              <p>
                Are you an Admin or Doctor?{' '}
                <Link
                  to="/portal"
                  className="text-cyan-300 hover:text-cyan-200 font-bold underline transition-colors"
                >
                  Doctor / Admin Portal
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
