// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from "react-router-dom";

// Import your components
import StudentAuth from "./components/StudentAuth";
import AdminAuth from "./components/AdminAuth";
import StudentDashboard from "./components/StudentDashboard";
import AdminDashboard from "./components/AdminDashboard";

// Home page component
const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-linaer-to-b from-blue-100 via-white to-blue-50 text-gray-800 scroll-smooth font-sans">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-10 py-5 bg-white/70 backdrop-blur-md shadow-md sticky top-0 z-50 border-b border-blue-100">
        <div className="text-2xl md:text-3xl font-extrabold text-blue-700 tracking-wide cursor-pointer hover:text-blue-600 transition">
         Innovatech Counseling Portal
        </div>
        <ul className="flex items-center space-x-6 text-lg font-medium">
          <li><a href="#home" className="hover:text-blue-600 transition">Home</a></li>
          <li><a href="#about" className="hover:text-blue-600 transition">About Us</a></li>
          <li><a href="#contact" className="hover:text-blue-600 transition">Contact Us</a></li>
          <li>
            <button
              onClick={() => navigate("/student")}
              className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 hover:shadow-lg transition duration-300"
            >
              Student Login
            </button>
          </li>
          <li>
            <button
              onClick={() => navigate("/admin")}
              className="bg-green-600 text-white px-5 py-2 rounded-xl hover:bg-green-700 hover:shadow-lg transition duration-300"
            >
              Admin Login
            </button>
          </li>
        </ul>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="relative flex flex-col items-center justify-center text-center h-screen px-6 overflow-hidden"
      >
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1581092335941-59ab6c2b4e6b?auto=format&fit=crop&w=1920&q=80')",
          }}
        ></div>

        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-linear-to-b from-blue-900/60 via-blue-800/40 to-white/30"></div>

        {/* Hero Content */}
        <div className="relative z-10 text-white">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 drop-shadow-lg leading-tight">
            Empower Your Counseling Journey
          </h1>
          <p className="max-w-2xl text-lg md:text-xl mb-10 text-gray-200">
            Streamline your admission and guidance process effortlessly.
            <br />
            Stay organized, connected, and informed — all in one place.
          </p>

          <button
            onClick={() => navigate("/student")}
            className="bg-linear-to-r from-blue-500 to-blue-700 text-white px-10 py-4 rounded-2xl text-xl font-semibold shadow-md hover:shadow-xl hover:scale-105 transition-transform duration-300"
          >
            Get Started Now
          </button>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="py-24 px-8 bg-white text-center border-t border-blue-100"
      >
        <h2 className="text-4xl md:text-5xl font-bold text-blue-700 mb-8">About Us</h2>
        <p className="max-w-3xl mx-auto text-gray-600 text-lg leading-relaxed">
          At Innovatech Students Counseling Portal, we are dedicated to simplifying the counseling and admission process for students and educational institutions. Our platform offers a seamless digital experience that connects students with counselors and administrators, ensuring that every step from application to admission is transparent and efficient.
          We aim to create a transparent and efficient system that saves time and reduces stress.
        </p>
        <div className="mt-10 flex justify-center flex-wrap gap-8">
          <div className="bg-blue-50 shadow-md rounded-2xl p-8 max-w-xs hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-blue-600 mb-2">For Students</h3>
            <p className="text-gray-600">Easily apply, track progress, and receive guidance through a smooth, digital process.</p>
          </div>
          <div className="bg-blue-50 shadow-md rounded-2xl p-8 max-w-xs hover:shadow-lg transition">
            <h3 className="text-xl font-semibold text-blue-600 mb-2">For Admins</h3>
            <p className="text-gray-600">Manage student data, verify applications, and streamline admissions efficiently.</p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="bg-linear-to-b from-blue-50 to-white py-24 px-8 text-center border-t border-blue-100"
      >
        <h2 className="text-4xl md:text-5xl font-bold text-blue-700 mb-6">Contact Us</h2>
        <p className="text-gray-600 mb-10 text-lg">
          Have questions or need assistance? We’d love to hear from you.
        </p>
        <div className="space-y-3 text-lg">
          <p>📧 <span className="font-semibold text-blue-600">support@counselingportal.com</span></p>
          <p>📞 <span className="font-semibold text-blue-600">+91 98765 43210</span></p>
          <p>📍 Bhimtal, Uttarakhand, India</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white/90 border-t py-5 text-center text-gray-500 text-sm backdrop-blur-sm">
        © {new Date().getFullYear()} <span className="font-medium text-blue-700">Innovatech Students Counseling Portal</span>. All rights reserved.
      </footer>
    </div>
  );
};

// Main App component
const App = () => (
  <Router>
    <Routes>
      {/* Home page */}
      <Route path="/" element={<HomePage />} />

      {/* Student login / signup */}
      <Route path="/student" element={<StudentAuth />} />

      {/* Admin login / signup */}
      <Route path="/admin" element={<AdminAuth />} />

      {/* Student dashboard */}
      <Route path="/dashboard" element={<StudentDashboard />} />

      {/* Admin dashboard */}
      <Route path="/admin-dashboard" element={<AdminDashboard />} />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </Router>
);

export default App;
