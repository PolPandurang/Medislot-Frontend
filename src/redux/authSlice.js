import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const LOGIN_URL = 'https://medislot-backend-mtn7.onrender.com/api/auth/login';
const REGISTER_URL = 'https://medislot-backend-mtn7.onrender.com/api/auth/register';
const PATIENT_PROFILE_URL = 'https://medislot-backend-mtn7.onrender.com/api/patient/profile';
const DEFAULT_PATIENT_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzYXRpc2giLCJpYXQiOjE3OTU1NDU4NTQsImV4cCI6MTc5NTU0OTQ1NH0.2uxv-yL_AJzGcd1QpPJXZDHzKW-S8krbXFedLhVe28o';

const getPatientToken = () => {
  const patientToken = localStorage.getItem('patientToken');
  if (patientToken) return patientToken;
  const token = localStorage.getItem('token');
  if (token && !token.startsWith('session_token_')) return token;
  return DEFAULT_PATIENT_TOKEN;
};

// Async thunk for login (Admin, Doctor, Patient)
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        LOGIN_URL,
        { username, password },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Authentication failed. Please check your credentials.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for patient registration
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ username, email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        REGISTER_URL,
        { username, email, password },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Registration failed. Please try again.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to fetch patient profile (GET /api/patient/profile)
export const fetchPatientProfile = createAsyncThunk(
  'auth/fetchPatientProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(PATIENT_PROFILE_URL, {
        headers: {
          Authorization: `Bearer ${getPatientToken()}`,
        },
      });
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to fetch profile.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to update patient profile (PUT /api/patient/profile)
export const updatePatientProfile = createAsyncThunk(
  'auth/updatePatientProfile',
  async ({ fullName, phone, dateOfBirth, gender, address }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        PATIENT_PROFILE_URL,
        { fullName, phone, dateOfBirth, gender, address },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getPatientToken()}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to update profile.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Initial State from localStorage if available
const storedPortalUser = localStorage.getItem('portalUser');
const storedPatientUser = localStorage.getItem('user');
const initialUser = storedPortalUser
  ? JSON.parse(storedPortalUser)
  : storedPatientUser
    ? JSON.parse(storedPatientUser)
    : null;
const initialToken =
  localStorage.getItem('adminToken') ||
  localStorage.getItem('doctorToken') ||
  localStorage.getItem('patientToken') ||
  localStorage.getItem('token') ||
  (initialUser?.token ? initialUser.token : null);
const initialRole = initialUser?.role || localStorage.getItem('portalRole') || null;

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    token: initialToken,
    role: initialRole,
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.role = null;
      state.loading = false;
      state.error = null;
      state.success = false;
      localStorage.removeItem('portalUser');
      localStorage.removeItem('portalRole');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('doctorToken');
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('patientToken');
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login User
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.user = action.payload;
        state.token = action.payload.token;
        state.role = action.payload.role;
        state.error = null;

        const roleUpper = action.payload.role?.toUpperCase();

        if (roleUpper === 'ADMIN' || roleUpper === 'DOCTOR') {
          const formattedUser = {
            ...action.payload,
            displayName:
              roleUpper === 'DOCTOR'
                ? `Dr. ${action.payload.username.replace(/^dr\.?/i, '').trim()}`
                : action.payload.username,
            portalType: roleUpper === 'ADMIN' ? 'Admin' : 'Doctor',
            loginTime: new Date().toISOString(),
          };
          localStorage.setItem('portalUser', JSON.stringify(formattedUser));
          localStorage.setItem('portalRole', action.payload.role);
          if (roleUpper === 'ADMIN') {
            localStorage.setItem('adminToken', action.payload.token);
          } else {
            localStorage.setItem('doctorToken', action.payload.token);
          }
        } else {
          // Patient login
          localStorage.setItem(
            'user',
            JSON.stringify({
              ...action.payload,
              name: action.payload.username,
            })
          );
          localStorage.setItem('token', action.payload.token);
          localStorage.setItem('patientToken', action.payload.token);
        }
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload || 'Login failed';
      })

      // Register Patient
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.user = action.payload;
        state.token = action.payload.token;
        state.role = action.payload.role || 'PATIENT';
        state.error = null;

        localStorage.setItem(
          'user',
          JSON.stringify({
            ...action.payload,
            name: action.payload.username,
          })
        );
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('patientToken', action.payload.token);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload || 'Registration failed';
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
