import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchPatientProfile, updatePatientProfile } from '../redux/authSlice';
import { assets } from '../assets/assets_frontend/assets';

const MyProfile = () => {
  const dispatch = useDispatch();
  const [isEdit, setIsEdit] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Initialize with localStorage user or sensible defaults
  const [userData, setUserData] = useState(() => {
    const saved = localStorage.getItem('user');
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      name: parsed.fullName || parsed.name || 'satish',
      image: parsed.image || parsed.profilePicture || assets.profile_pic,
      email: parsed.email || 'satish@gmail.com',
      phone: parsed.phone || '9876543210',
      address:
        typeof parsed.address === 'string'
          ? parsed.address
          : parsed.address?.line1
            ? [parsed.address.line1, parsed.address.line2].filter(Boolean).join(', ')
            : 'Pune, Maharashtra',
      gender: parsed.gender || 'Male',
      dob: parsed.dateOfBirth || parsed.dob || '2002-05-15',
    };
  });

  const [tempData, setTempData] = useState(userData);

  // Fetch patient profile from GET /api/patient/profile on mount
  useEffect(() => {
    dispatch(fetchPatientProfile())
      .unwrap()
      .then((data) => {
        if (data) {
          const mapped = {
            name: (data.fullName || data.username || 'satish').trim(),
            image: userData.image || assets.profile_pic,
            email: data.email || 'satish@gmail.com',
            phone: data.phone || '',
            address: data.address || '',
            gender: data.gender || 'Male',
            dob: data.dateOfBirth || '2002-05-15',
          };
          setUserData(mapped);
          setTempData(mapped);
          const stored = JSON.parse(localStorage.getItem('user') || '{}');
          localStorage.setItem('user', JSON.stringify({ ...stored, ...data, name: mapped.name }));
        }
      })
      .catch((err) => {
        console.warn('GET /api/patient/profile fallback:', err);
      });
  }, [dispatch]);

  // Synchronize when isEdit toggles
  useEffect(() => {
    setTempData(userData);
  }, [isEdit, userData]);

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempData((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    const addressString =
      typeof tempData.address === 'string'
        ? tempData.address
        : [tempData.address?.line1, tempData.address?.line2].filter(Boolean).join(', ');

    try {
      const updatedResponse = await dispatch(
        updatePatientProfile({
          fullName: tempData.name,
          phone: tempData.phone,
          dateOfBirth: tempData.dob,
          gender: tempData.gender,
          address: addressString,
        })
      ).unwrap();

      const updatedProfile = {
        ...tempData,
        name: (updatedResponse?.fullName || tempData.name).trim(),
        phone: updatedResponse?.phone ?? tempData.phone,
        dob: updatedResponse?.dateOfBirth ?? tempData.dob,
        gender: updatedResponse?.gender ?? tempData.gender,
        address: updatedResponse?.address ?? addressString,
      };
      setUserData(updatedProfile);

      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem(
        'user',
        JSON.stringify({
          ...stored,
          ...updatedResponse,
          ...updatedProfile,
          profilePicture: updatedProfile.image,
        })
      );
    } catch (err) {
      console.warn('PUT /api/patient/profile fallback:', err);
      setUserData({ ...tempData, address: addressString });
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem(
        'user',
        JSON.stringify({
          ...stored,
          ...tempData,
          address: addressString,
          profilePicture: tempData.image,
        })
      );
    }

    setIsEdit(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleCancel = () => {
    setTempData(userData);
    setIsEdit(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Title */}
      <div className="text-center text-2xl sm:text-3xl text-gray-500 font-medium tracking-wide mb-8">
        <p>
          MY <span className="text-gray-800 font-bold">PROFILE</span>
        </p>
      </div>

      {/* Saved Success Notification */}
      {savedSuccess && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">
              ✓
            </span>
            <span className="font-semibold">Profile information updated successfully!</span>
          </div>
          <span className="text-xs text-emerald-600 font-medium">Saved to MediSlot</span>
        </div>
      )}

      {/* =========================================================================
          CARD 1: HERO / IDENTITY CARD (Signature Slate-900 / Blue-900 Theme)
      ========================================================================= */}
      <div className="relative bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border border-blue-800 rounded-3xl p-6 sm:p-8 text-white shadow-2xl mb-8 overflow-hidden">
        {/* Background Watermark */}
        <div className="absolute right-0 top-0 bottom-0 flex items-center pointer-events-none select-none opacity-10">
          <img
            src="/MediSlot.png"
            alt="MediSlot Watermark"
            className="w-80 h-80 object-contain translate-x-12"
          />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Avatar & Basic Identity */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            {/* Avatar with Upload in Edit Mode */}
            <div className="relative group">
              <img
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover shadow-xl border-4 border-white/20 bg-slate-800"
                src={isEdit ? tempData.image : userData.image}
                alt={userData.name}
              />
              {isEdit ? (
                <label
                  htmlFor="profile-image-upload"
                  className="absolute inset-0 bg-black/60 rounded-2xl flex flex-col items-center justify-center cursor-pointer opacity-90 hover:opacity-100 transition-all border-2 border-dashed border-cyan-400"
                >
                  <img
                    src={assets.upload_icon}
                    alt="Upload"
                    className="w-7 h-7 filter invert mb-1"
                  />
                  <span className="text-[11px] font-semibold text-cyan-300">
                    Change Photo
                  </span>
                  <input
                    type="file"
                    id="profile-image-upload"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <span className="absolute -bottom-2 -right-2 bg-emerald-500 border-2 border-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md">
                  Active
                </span>
              )}
            </div>

            {/* Name, Status & Badges */}
            <div className="flex flex-col justify-center">
              {isEdit ? (
                <div className="space-y-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    value={tempData.name}
                    onChange={(e) =>
                      setTempData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="text-xl sm:text-2xl font-bold text-white bg-white/10 border border-white/20 rounded-xl px-4 py-2 w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:bg-white/15"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2.5 justify-center sm:justify-start">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {userData.name}
                  </h1>
                  <img
                    src={assets.verified_icon}
                    alt="Verified Patient"
                    className="w-6 h-6"
                    title="Verified Patient"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-cyan-300 border border-blue-500/30">
                  Patient ID: #MS-7890
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-slate-200">
                  📍 Pune, Maharashtra
                </span>
              </div>
            </div>
          </div>

          {/* Action Button: Edit / Save Controls */}
          <div className="flex items-center gap-3">
            {isEdit ? (
              <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-cyan-900/40 hover:shadow-cyan-400/40 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>💾</span>
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-5 py-2.5 bg-white/10 border border-white/20 text-white font-medium text-sm rounded-xl hover:bg-white/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsEdit(true)}
                className="px-6 py-2.5 bg-white text-slate-900 font-semibold text-sm rounded-xl hover:bg-cyan-300 hover:text-slate-900 transition-all duration-300 shadow-lg hover:shadow-cyan-400/20 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
              >
                <span>✏️</span>
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          INFORMATION CARDS (Grid Layout of Distinct Cards)
      ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* -------------------------------------------------------------
            CARD 2: CONTACT INFORMATION CARD
        -------------------------------------------------------------- */}
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6 sm:p-7 flex flex-col justify-between">
          <div>
            {/* Card Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg shadow-sm border border-blue-100">
                  📞
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Contact Information
                  </h2>
                  <p className="text-xs text-gray-500">Your reachable phone & address</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                Primary Contact
              </span>
            </div>

            {/* Inner Cards / Items */}
            <div className="space-y-4">
              {/* Email Card Tile */}
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-200/70">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Email Address
                  </span>
                  <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Verified
                  </span>
                </div>
                {isEdit ? (
                  <input
                    type="email"
                    value={tempData.email}
                    onChange={(e) =>
                      setTempData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full mt-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-sm sm:text-base font-semibold text-blue-600 break-all">
                    {userData.email}
                  </p>
                )}
              </div>

              {/* Phone Card Tile */}
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-200/70">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Phone Number
                </span>
                {isEdit ? (
                  <input
                    type="text"
                    value={tempData.phone}
                    onChange={(e) =>
                      setTempData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="w-full mt-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-sm sm:text-base font-semibold text-gray-800">
                    {userData.phone}
                  </p>
                )}
              </div>

              {/* Address Card Tile */}
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-200/70">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Residential Address
                </span>
                {isEdit ? (
                  <input
                    type="text"
                    value={
                      typeof tempData.address === 'string'
                        ? tempData.address
                        : [tempData.address?.line1, tempData.address?.line2].filter(Boolean).join(', ')
                    }
                    onChange={(e) =>
                      setTempData((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    className="w-full mt-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                ) : (
                  <p className="text-sm font-medium text-gray-700 leading-relaxed">
                    {typeof userData.address === 'string'
                      ? userData.address
                      : [userData.address?.line1, userData.address?.line2].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
            <span>Location: Pune, MH</span>
            <span>Emergency SMS: Enabled</span>
          </div>
        </div>

        {/* -------------------------------------------------------------
            CARD 3: BASIC & DEMOGRAPHIC INFORMATION CARD
        -------------------------------------------------------------- */}
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6 sm:p-7 flex flex-col justify-between">
          <div>
            {/* Card Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center text-lg shadow-sm border border-cyan-100">
                  👤
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Basic Information
                  </h2>
                  <p className="text-xs text-gray-500">Demographics & personal records</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-full">
                Personal
              </span>
            </div>

            {/* Inner Cards / Items */}
            <div className="space-y-4">
              {/* Gender Card Tile */}
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-200/70">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Gender
                </span>
                {isEdit ? (
                  <select
                    value={tempData.gender}
                    onChange={(e) =>
                      setTempData((prev) => ({ ...prev, gender: e.target.value }))
                    }
                    className="w-full mt-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <p className="text-sm sm:text-base font-semibold text-gray-800">
                    {userData.gender}
                  </p>
                )}
              </div>

              {/* Birthday Card Tile */}
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-200/70">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Date of Birth
                </span>
                {isEdit ? (
                  <input
                    type="date"
                    value={tempData.dob}
                    onChange={(e) =>
                      setTempData((prev) => ({ ...prev, dob: e.target.value }))
                    }
                    className="w-full mt-1 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 cursor-pointer"
                  />
                ) : (
                  <p className="text-sm sm:text-base font-semibold text-gray-800">
                    {userData.dob}
                  </p>
                )}
              </div>

              {/* Health Record Summary Tile */}
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-200/70">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Blood Group / Rh Factor
                  </span>
                  <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                    Medical
                  </span>
                </div>
                <p className="text-sm sm:text-base font-semibold text-gray-800">
                  O+ (Positive)
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
            <span>Insurance: Verified</span>
            <span>Record Status: Active</span>
          </div>
        </div>

      </div>

      {/* Bottom Save Reminder Bar when in Edit Mode */}
      {isEdit && (
        <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 border border-blue-800 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <span className="text-xl">✏️</span>
            <div>
              <p className="text-sm font-semibold">You are currently editing your profile</p>
              <p className="text-xs text-cyan-300">Click save when you are finished to apply updates</p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleSave}
              className="w-full sm:w-auto px-6 py-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-semibold text-sm rounded-xl hover:shadow-cyan-400/40 hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              Save Information
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="w-full sm:w-auto px-5 py-2 bg-white/10 text-white text-sm font-medium rounded-xl hover:bg-white/20 transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProfile;
