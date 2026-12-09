import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDoctors } from '../redux/doctorSlice';
import { assets } from '../assets/assets_frontend/assets.js';

// Create the context with default empty array
const DoctorsContext = createContext([]);

export const DoctorsProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { doctorsList } = useSelector((state) => state.doctor);

  useEffect(() => {
    dispatch(fetchDoctors());
  }, [dispatch]);

  const value = useMemo(() => {
    if (doctorsList && doctorsList.length > 0) {
      // Normalize backend doctors to have both id and _id, image fallback, experience formatting
      return doctorsList.map((doc) => ({
        ...doc,
        _id: doc._id || String(doc.id),
        id: doc.id || doc._id,
        image: doc.image || assets.profile_pic,
        available: doc.available !== undefined ? doc.available : true,
      }));
    }
    return [];
  }, [doctorsList]);

  return (
    <DoctorsContext.Provider value={value}>
      {children}
    </DoctorsContext.Provider>
  );
};

export const useDoctors = () => useContext(DoctorsContext);
