import React from "react";
import { Link } from "react-router-dom";
import { specialityData } from "../assets/assets_frontend/assets.js";

/**
 * Convert a speciality name to a URL‑friendly slug.
 * Example: "General physician" → "general-physician"
 */
const toSlug = (text) =>
  text.trim().toLowerCase().replace(/\s+/g, "-");

/**
 * Horizontal scrollable menu showing each speciality as a card.
 * Clicking a card navigates to `/doctors/:speciality`.
 */
const SpecialityMenu = () => {
  return (
    <section className="w-full py-8 bg-gray-50">
      {/* Title */}
      <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">
        Find By Speciality
      </h2>

      {/* Card container – horizontal scroll */}
      <div className="flex justify-center overflow-x-auto space-x-4 px-4 mx-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200">
        {specialityData.map((item) => (
          <Link
            key={item.speciality}
            to={`/doctors/${toSlug(item.speciality)}`}
            className="flex-none w-48 bg-gradient-to-br from-sky-400 to-sky-600 rounded-xl overflow-hidden shadow-lg transform hover:scale-105 transition-all duration-300 cursor-pointer text-white"
          >
            <div className="flex flex-col items-center p-4">
              {/* Image */}
              <img
                src={item.image}
                alt={item.speciality}
                className="h-20 w-20 object-contain mb-3"
              />
              {/* Name */}
              <span className="text-lg font-medium text-gray-700 text-center">
                {item.speciality}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default SpecialityMenu;
