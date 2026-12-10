import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE_URL = 'https://medislot-backend-mtn7.onrender.com/api/doctors';
const REGISTER_URL = 'https://medislot-backend-mtn7.onrender.com/api/doctors/register';
const DOCTOR_APPOINTMENTS_URL = 'https://medislot-backend-mtn7.onrender.com/api/doctors/appointments';
const DEFAULT_DOCTOR_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJyYW0xMjMiLCJpYXQiOjE3OTU1NTAwODAsImV4cCI6MTc5NTU1MzY4MH0.qVvEF-uyvKg-ZNhtPeLtW40w0vfw-Fz_BFcT6zww_zA';

const getDoctorAuthHeaders = (getState) => {
  const state = getState();
  const token =
    localStorage.getItem('doctorToken') ||
    state.auth?.token ||
    DEFAULT_DOCTOR_TOKEN;
  return {
    Authorization: `Bearer ${token}`,
  };
};

// Async thunk to register doctor using multipart/form-data
export const registerDoctor = createAsyncThunk(
  'doctor/registerDoctor',
  async (formData, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const token = state.auth?.token || localStorage.getItem('adminToken');

      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await axios.post(REGISTER_URL, formData, {
        headers,
      });

      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to register doctor.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to fetch all doctors
export const fetchDoctors = createAsyncThunk(
  'doctor/fetchDoctors',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(BASE_URL);
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to fetch doctors list.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to fetch a single doctor by ID
export const fetchDoctorById = createAsyncThunk(
  'doctor/fetchDoctorById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${BASE_URL}/${id}`);
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to fetch doctor details.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to fetch doctor's appointments (GET /api/doctors/appointments)
export const fetchDoctorAppointments = createAsyncThunk(
  'doctor/fetchDoctorAppointments',
  async (_, { getState, rejectWithValue }) => {
    try {
      const response = await axios.get(DOCTOR_APPOINTMENTS_URL, {
        headers: getDoctorAuthHeaders(getState),
      });
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to fetch doctor appointments.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to accept an appointment (PUT /api/doctors/appointments/:id/accept)
export const acceptDoctorAppointment = createAsyncThunk(
  'doctor/acceptDoctorAppointment',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${DOCTOR_APPOINTMENTS_URL}/${id}/accept`,
        {},
        { headers: getDoctorAuthHeaders(getState) }
      );
      return { id, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to accept appointment.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to reject an appointment (PUT /api/doctors/appointments/:id/reject)
export const rejectDoctorAppointment = createAsyncThunk(
  'doctor/rejectDoctorAppointment',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${DOCTOR_APPOINTMENTS_URL}/${id}/reject`,
        {},
        { headers: getDoctorAuthHeaders(getState) }
      );
      return { id, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to reject appointment.';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk to complete an appointment (PUT /api/doctors/appointments/:id/complete)
export const completeDoctorAppointment = createAsyncThunk(
  'doctor/completeDoctorAppointment',
  async (id, { getState, rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${DOCTOR_APPOINTMENTS_URL}/${id}/complete`,
        {},
        { headers: getDoctorAuthHeaders(getState) }
      );
      return { id, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        (typeof error.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Failed to complete appointment.';
      return rejectWithValue(errorMessage);
    }
  }
);

const doctorSlice = createSlice({
  name: 'doctor',
  initialState: {
    loading: false,
    error: null,
    success: false,
    doctor: null,
    doctorsList: [],
    doctorsLoading: false,
    doctorsError: null,
    selectedDoctor: null,
    selectedDoctorLoading: false,
    selectedDoctorError: null,
    doctorAppointments: [],
    doctorAppointmentsLoading: false,
    doctorAppointmentsError: null,
    appointmentActionLoadingId: null,
  },
  reducers: {
    resetDoctorState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
    },
    toggleAvailability: (state, action) => {
      const docId = action.payload;
      state.doctorsList = state.doctorsList.map((doc) =>
        doc.id === docId || doc._id === docId
          ? { ...doc, available: doc.available !== undefined ? !doc.available : false }
          : doc
      );
    },
  },
  extraReducers: (builder) => {
    builder
      // Register Doctor
      .addCase(registerDoctor.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(registerDoctor.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.doctor = action.payload;
        state.error = null;
        if (action.payload) {
          state.doctorsList = [action.payload, ...state.doctorsList];
        }
      })
      .addCase(registerDoctor.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error = action.payload || 'Doctor registration failed.';
      })

      // Fetch Doctors
      .addCase(fetchDoctors.pending, (state) => {
        state.doctorsLoading = true;
        state.doctorsError = null;
      })
      .addCase(fetchDoctors.fulfilled, (state, action) => {
        state.doctorsLoading = false;
        state.doctorsList = Array.isArray(action.payload) ? action.payload : [];
        state.doctorsError = null;
      })
      .addCase(fetchDoctors.rejected, (state, action) => {
        state.doctorsLoading = false;
        state.doctorsError = action.payload || 'Failed to fetch doctors.';
      })

      // Fetch Doctor By ID
      .addCase(fetchDoctorById.pending, (state) => {
        state.selectedDoctorLoading = true;
        state.selectedDoctorError = null;
      })
      .addCase(fetchDoctorById.fulfilled, (state, action) => {
        state.selectedDoctorLoading = false;
        state.selectedDoctor = action.payload;
        state.selectedDoctorError = null;
      })
      .addCase(fetchDoctorById.rejected, (state, action) => {
        state.selectedDoctorLoading = false;
        state.selectedDoctorError = action.payload || 'Failed to fetch doctor details.';
      })

      // Fetch Doctor Appointments
      .addCase(fetchDoctorAppointments.pending, (state) => {
        state.doctorAppointmentsLoading = true;
        state.doctorAppointmentsError = null;
      })
      .addCase(fetchDoctorAppointments.fulfilled, (state, action) => {
        state.doctorAppointmentsLoading = false;
        state.doctorAppointments = Array.isArray(action.payload) ? action.payload : [];
        state.doctorAppointmentsError = null;
      })
      .addCase(fetchDoctorAppointments.rejected, (state, action) => {
        state.doctorAppointmentsLoading = false;
        state.doctorAppointmentsError = action.payload || 'Failed to fetch doctor appointments.';
      })

      // Accept Appointment
      .addCase(acceptDoctorAppointment.pending, (state, action) => {
        state.appointmentActionLoadingId = action.meta.arg;
      })
      .addCase(acceptDoctorAppointment.fulfilled, (state, action) => {
        state.appointmentActionLoadingId = null;
        const { id, data } = action.payload;
        state.doctorAppointments = state.doctorAppointments.map((apt) =>
          apt.id === id ? { ...apt, ...(data || {}), status: data?.status || 'ACCEPTED' } : apt
        );
      })
      .addCase(acceptDoctorAppointment.rejected, (state) => {
        state.appointmentActionLoadingId = null;
      })

      // Reject Appointment
      .addCase(rejectDoctorAppointment.pending, (state, action) => {
        state.appointmentActionLoadingId = action.meta.arg;
      })
      .addCase(rejectDoctorAppointment.fulfilled, (state, action) => {
        state.appointmentActionLoadingId = null;
        const { id, data } = action.payload;
        state.doctorAppointments = state.doctorAppointments.map((apt) =>
          apt.id === id ? { ...apt, ...(data || {}), status: data?.status || 'REJECTED' } : apt
        );
      })
      .addCase(rejectDoctorAppointment.rejected, (state) => {
        state.appointmentActionLoadingId = null;
      })

      // Complete Appointment
      .addCase(completeDoctorAppointment.pending, (state, action) => {
        state.appointmentActionLoadingId = action.meta.arg;
      })
      .addCase(completeDoctorAppointment.fulfilled, (state, action) => {
        state.appointmentActionLoadingId = null;
        const { id, data } = action.payload;
        state.doctorAppointments = state.doctorAppointments.map((apt) =>
          apt.id === id ? { ...apt, ...(data || {}), status: data?.status || 'COMPLETED' } : apt
        );
      })
      .addCase(completeDoctorAppointment.rejected, (state) => {
        state.appointmentActionLoadingId = null;
      });
  },
});

export const { resetDoctorState, toggleAvailability } = doctorSlice.actions;
export default doctorSlice.reducer;
