import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BOOK_URL = 'https://medislot-backend-mtn7.onrender.com/api/appointments/book';
const MY_APPOINTMENTS_URL = 'https://medislot-backend-mtn7.onrender.com/api/appointments/my';
const ADMIN_APPOINTMENTS_URL = 'https://medislot-backend-mtn7.onrender.com/api/admin/appointments';
const DEFAULT_BEARER_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzYXRpc2giLCJpYXQiOjE3OTU1NDYwMDcsImV4cCI6MTc5NTU0OTYwN30.Wie9Y-KilVH40OIo3GKFNYDhUiEsiNYYiZmlRjMBZew';
const DEFAULT_ADMIN_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJQYW5kYSIsImlhdCI6MTc5NTU0Njg1MSwiZXhwIjoxNzk1NTUwNDUxfQ.tkgp8tkISIsS3BCzf-vE6rbF1uPP6iHR7oKaD5Msn9A';

const getAuthToken = (providedToken) => {
  if (providedToken) return providedToken;
  const patientToken = localStorage.getItem('patientToken');
  if (patientToken) return patientToken;
  const token = localStorage.getItem('token');
  if (token && !token.startsWith('session_token_')) return token;
  return DEFAULT_BEARER_TOKEN;
};

// Async thunk to book appointment
export const bookAppointment = createAsyncThunk(
  'appointment/bookAppointment',
  async ({ doctorId, appointmentDate, appointmentTime, token }, { rejectWithValue }) => {
    try {
      const authToken = getAuthToken(token);

      const response = await axios.post(
        BOOK_URL,
        {
          doctorId: Number(doctorId),
          appointmentDate,
          appointmentTime,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to book appointment.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to fetch logged-in patient's appointments
export const fetchMyAppointments = createAsyncThunk(
  'appointment/fetchMyAppointments',
  async (token, { rejectWithValue }) => {
    try {
      const authToken = getAuthToken(token);

      const response = await axios.get(MY_APPOINTMENTS_URL, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to fetch your appointments.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to fetch all appointments for admin (GET /api/admin/appointments)
export const fetchAdminAppointments = createAsyncThunk(
  'appointment/fetchAdminAppointments',
  async (token, { rejectWithValue }) => {
    try {
      const adminToken =
        token ||
        localStorage.getItem('adminToken') ||
        DEFAULT_ADMIN_TOKEN;

      const response = await axios.get(ADMIN_APPOINTMENTS_URL, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to fetch admin appointments.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to cancel an appointment from patient side (PUT /api/appointments/:id/cancel)
export const cancelAppointment = createAsyncThunk(
  'appointment/cancelAppointment',
  async (arg, { rejectWithValue }) => {
    const id = typeof arg === 'object' ? arg.id : arg;
    const token = typeof arg === 'object' ? arg.token : undefined;
    try {
      const authToken = getAuthToken(token);

      const response = await axios.put(
        `https://medislot-backend-mtn7.onrender.com/api/appointments/${id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      return { id, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to cancel appointment.';
      return rejectWithValue(errorMessage);
    }
  }
);

const appointmentSlice = createSlice({
  name: 'appointment',
  initialState: {
    bookingLoading: false,
    bookingSuccess: false,
    bookingError: null,
    lastBooking: null,
    appointmentsList: [],
    myAppointments: [],
    myAppointmentsLoading: false,
    myAppointmentsError: null,
    cancelLoadingId: null,
    adminAppointments: [],
    adminAppointmentsLoading: false,
    adminAppointmentsError: null,
  },
  reducers: {
    resetBookingState: (state) => {
      state.bookingLoading = false;
      state.bookingSuccess = false;
      state.bookingError = null;
      state.lastBooking = null;
    },
    setBookingFallback: (state, action) => {
      state.bookingLoading = false;
      state.bookingSuccess = true;
      state.lastBooking = action.payload;
      state.bookingError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Book Appointment
      .addCase(bookAppointment.pending, (state) => {
        state.bookingLoading = true;
        state.bookingSuccess = false;
        state.bookingError = null;
      })
      .addCase(bookAppointment.fulfilled, (state, action) => {
        state.bookingLoading = false;
        state.bookingSuccess = true;
        state.lastBooking = action.payload;
        state.bookingError = null;
        if (action.payload) {
          state.appointmentsList = [action.payload, ...state.appointmentsList];
          state.myAppointments = [action.payload, ...state.myAppointments];
          try {
            localStorage.setItem('lastBookedAppointment', JSON.stringify(action.payload));
          } catch (e) {
            console.error('Failed to save booking to localStorage:', e);
          }
        }
      })
      .addCase(bookAppointment.rejected, (state, action) => {
        state.bookingLoading = false;
        state.bookingSuccess = false;
        state.bookingError = action.payload || 'Failed to book appointment.';
      })

      // Fetch My Appointments
      .addCase(fetchMyAppointments.pending, (state) => {
        state.myAppointmentsLoading = true;
        state.myAppointmentsError = null;
      })
      .addCase(fetchMyAppointments.fulfilled, (state, action) => {
        state.myAppointmentsLoading = false;
        state.myAppointments = Array.isArray(action.payload) ? action.payload : [];
        state.myAppointmentsError = null;
      })
      .addCase(fetchMyAppointments.rejected, (state, action) => {
        state.myAppointmentsLoading = false;
        state.myAppointmentsError = action.payload || 'Failed to fetch appointments.';
      })

      // Fetch Admin Appointments
      .addCase(fetchAdminAppointments.pending, (state) => {
        state.adminAppointmentsLoading = true;
        state.adminAppointmentsError = null;
      })
      .addCase(fetchAdminAppointments.fulfilled, (state, action) => {
        state.adminAppointmentsLoading = false;
        state.adminAppointments = Array.isArray(action.payload) ? action.payload : [];
        state.adminAppointmentsError = null;
      })
      .addCase(fetchAdminAppointments.rejected, (state, action) => {
        state.adminAppointmentsLoading = false;
        state.adminAppointmentsError = action.payload || 'Failed to fetch admin appointments.';
      })

      // Cancel Appointment (Patient)
      .addCase(cancelAppointment.pending, (state, action) => {
        const id = typeof action.meta.arg === 'object' ? action.meta.arg.id : action.meta.arg;
        state.cancelLoadingId = id;
      })
      .addCase(cancelAppointment.fulfilled, (state, action) => {
        state.cancelLoadingId = null;
        const { id, data } = action.payload;
        state.myAppointments = state.myAppointments.map((apt) =>
          apt.id === id ? { ...apt, ...(data || {}), status: data?.status || 'CANCELLED' } : apt
        );
      })
      .addCase(cancelAppointment.rejected, (state) => {
        state.cancelLoadingId = null;
      });
  },
});

export const { resetBookingState, setBookingFallback } = appointmentSlice.actions;
export default appointmentSlice.reducer;
