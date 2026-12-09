import React from 'react';
import about_image from '../assets/assets_frontend/about_image.png';

const About = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Title */}
      <div className="text-center text-2xl sm:text-3xl text-gray-500 font-medium tracking-wide">
        <p>
          ABOUT <span className="text-gray-800 font-bold">US</span>
        </p>
      </div>

      {/* Main Content: Image & Story */}
      <div className="my-10 flex flex-col md:flex-row gap-10 lg:gap-14 items-center justify-center">
        {/* About Image */}
        <div className="w-full md:max-w-[380px] flex-shrink-0">
          <img
            className="w-full h-auto rounded-2xl shadow-xl object-cover"
            src={about_image}
            alt="Doctors at MediSlot"
          />
        </div>

        {/* Text Details */}
        <div className="flex flex-col justify-center gap-6 md:w-3/5 text-sm sm:text-base text-gray-600 leading-relaxed">
          <p>
            Welcome to <span className="font-semibold text-gray-800">MediSlot</span>, your trusted partner in managing healthcare needs conveniently and efficiently. At MediSlot, we understand the challenges individuals face when it comes to scheduling doctor appointments and managing healthcare records in today's fast-paced world.
          </p>
          <p>
            MediSlot is committed to excellence in healthcare technology. We continuously strive to enhance our platform, integrating the latest advancements to improve patient experience and deliver superior booking services. Whether you're booking your first consultation or managing ongoing specialist visits, MediSlot is here to support you every step of the way.
          </p>

          <div className="pt-2">
            <h3 className="text-gray-800 font-bold text-base sm:text-lg mb-2">
              Our Vision
            </h3>
            <p>
              Our vision at MediSlot is to create a seamless healthcare experience for every user. We aim to bridge the gap between patients and healthcare providers, making it easier for you to access quality care when you need it, wherever you are.
            </p>
          </div>
        </div>
      </div>

      {/* Why Choose Us Section */}
      <div className="mt-16 sm:mt-24 mb-14">
        <div className="text-xl sm:text-2xl text-gray-500 mb-6 font-medium">
          <p>
            WHY <span className="text-gray-800 font-bold">CHOOSE US</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="border border-gray-200 rounded-xl p-8 sm:p-10 flex flex-col gap-4 text-sm sm:text-base text-gray-600 hover:bg-slate-900 hover:text-white transition-all duration-300 cursor-pointer shadow-sm hover:shadow-xl group">
            <h4 className="font-bold text-gray-800 group-hover:text-cyan-300 transition-colors uppercase tracking-wider text-sm">
              Efficiency:
            </h4>
            <p className="leading-relaxed">
              Streamlined appointment scheduling that fits effortlessly into your busy lifestyle without tedious phone calls or waiting queues.
            </p>
          </div>

          {/* Card 2 */}
          <div className="border border-gray-200 rounded-xl p-8 sm:p-10 flex flex-col gap-4 text-sm sm:text-base text-gray-600 hover:bg-slate-900 hover:text-white transition-all duration-300 cursor-pointer shadow-sm hover:shadow-xl group">
            <h4 className="font-bold text-gray-800 group-hover:text-cyan-300 transition-colors uppercase tracking-wider text-sm">
              Convenience:
            </h4>
            <p className="leading-relaxed">
              Immediate access to an extensive network of 100+ trusted healthcare professionals and specialists right in your local area.
            </p>
          </div>

          {/* Card 3 */}
          <div className="border border-gray-200 rounded-xl p-8 sm:p-10 flex flex-col gap-4 text-sm sm:text-base text-gray-600 hover:bg-slate-900 hover:text-white transition-all duration-300 cursor-pointer shadow-sm hover:shadow-xl group">
            <h4 className="font-bold text-gray-800 group-hover:text-cyan-300 transition-colors uppercase tracking-wider text-sm">
              Personalization:
            </h4>
            <p className="leading-relaxed">
              Tailored doctor recommendations and timely appointment reminders designed to help you proactively manage your health journey.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
