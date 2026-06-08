import React, { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";
import { setDoc, doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { auth, provider, db } from "../firebase";

const AdminAuth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();
  const ADMIN_SECRET_KEY = "adminaccess@457";

  // ✅ Helper: ensure Firestore record exists
  const ensureAdminRecord = async (user) => {
    try {
      const adminRef = doc(db, "admins", user.uid);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists()) {
        await setDoc(adminRef, {
          fullName: user.displayName || fullName || "Admin User",
          email: user.email,
          createdAt: new Date(),
          role: "admin",
        });
        console.log("✅ Admin record created for:", user.email);
      }
    } catch (err) {
      console.error("Error ensuring admin record:", err);
    }
  };

  // Custom message display
  const showMessage = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  // 🔹 Handle Sign In / Sign Up
  const handleAuth = async (e) => {
    e.preventDefault();

    if (adminKey !== ADMIN_SECRET_KEY) {
      showMessage("Invalid Admin Key! Access denied.", "error");
      return;
    }

    try {
      if (isSignUp) {
        // 🔹 Admin Sign Up
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        await ensureAdminRecord(userCred.user);
        showMessage("Admin account created successfully! Please sign in below.", "success");

        // Reset form & switch to Sign In
        setFullName("");
        setEmail("");
        setPassword("");
        setAdminKey("");
        setIsSignUp(false);
      } else {
        // 🔹 Admin Sign In
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        await ensureAdminRecord(userCred.user);
        showMessage("Admin login successful!", "success");
        navigate("/admin-dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Auth Error:", err);
      showMessage(err.message || "An authentication error occurred.", "error");
    }
  };

  // 🔹 Handle Google Sign-In
  const handleGoogleSignIn = async () => {
    if (adminKey !== ADMIN_SECRET_KEY) {
      showMessage("Invalid Admin Key! Access denied.", "error");
      return;
    }

    try {
      const result = await signInWithPopup(auth, provider);
      await ensureAdminRecord(result.user);

      showMessage("Signed in with Google successfully!", "success");
      navigate("/admin-dashboard", { replace: true });
    } catch (err) {
      console.error("Google Auth Error:", err);
      showMessage(err.message || "Google Sign-In failed.", "error");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-b from-green-100 to-white font-sans p-4">
      {/* ✅ Custom Message Modal */}
      {message && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-xl text-white ${
            message.type === "success" ? "bg-green-500" : "bg-red-500"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md text-center border-t-8 border-green-600">
        <h1 className="text-3xl font-bold text-green-700 mb-6">
          {isSignUp ? "Admin Account Setup" : "Admin Portal Login"}
        </h1>

        <form onSubmit={handleAuth} className="space-y-4">
          {isSignUp && (
            <input
              type="text"
              placeholder="Full Name"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition duration-150"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition duration-150"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition duration-150"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Admin Secret Key"
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition duration-150"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition duration-150 shadow-md"
          >
            {isSignUp ? "Create Admin Account" : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6">
          <div className="relative flex items-center justify-center my-4">
            <div className="w-full border-t border-gray-300"></div>
            <div className="absolute bg-white px-3 text-gray-500 text-sm">OR</div>
          </div>

                   <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center bg-white border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition duration-200 ease-in-out transform hover:scale-[1.01] shadow-md hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-gray-200"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 533.5 544.3" xmlns="http://www.w3.org/2000/svg">
              <path d="M533.5 255.448c0-18.068-1.503-34.526-4.479-50.145H269.41v94.757h146.732c-6.177 34.422-25.022 63.6-53.535 84.721v67.755h87.732c51.528-47.545 81.385-117.218 81.385-197.088z" fill="#4285F4"/>
              <path d="M269.41 544.312c74.45 0 137.042-24.328 182.723-67.755l-87.732-67.755c-24.328 16.216-55.771 25.86-94.991 25.86-72.296 0-133.585-48.43-155.602-113.125H24.328v67.755C70.01 495.82 163.66 544.312 269.41 544.312z" fill="#34A853"/>
              <path d="M113.808 333.187c-5.77-16.216-9.17-33.374-9.17-50.537 0-17.163 3.4-34.321 9.17-50.537v-67.755H24.328c-18.068 34.422-28.71 73.18-28.71 118.292s10.642 83.87 28.71 118.292l89.48-67.755z" fill="#FBBC05"/>
              <path d="M269.41 106.688c39.112 0 74.558 14.288 101.996 41.38l77.747-75.31c-45.68-42.31-108.273-68.106-179.743-68.106-105.75 0-199.4 48.492-245.08 133.275l89.48 67.755c22.017-64.695 83.306-113.125 155.602-113.125z" fill="#EA4335"/>
            </svg>
            <span>Sign in with Google</span>
          </button>
        </div>

        <p className="mt-6 text-gray-600">
          {isSignUp ? "Already have an account? " : "Don’t have an account? "}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-green-600 font-bold hover:underline"
          >
            {isSignUp ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AdminAuth;
