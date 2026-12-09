import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchDoctors } from '../redux/doctorSlice';
import Header from '../components/Header';
import SpecialityMenu from '../components/SpecialityMenu';
import TopDoctors from '../components/TopDoctors';
import Banner from '../components/Banner';
import { Link } from 'react-router-dom';

const Home = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchDoctors());
  }, [dispatch]);

  return (
    <div>
      <Header />
      <SpecialityMenu />
      <TopDoctors />
      <div className="flex justify-center mt-6">
        <Link
          to="/doctors"
          onClick={() => window.scrollTo(0, 0)}
          className="px-8 py-3 bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 text-white text-sm font-semibold rounded-full shadow-md hover:scale-105 active:scale-95 transition-all duration-300"
        >
          More Doctors
        </Link>
      </div>
      <Banner />
    </div>
  );
};

export default Home;
