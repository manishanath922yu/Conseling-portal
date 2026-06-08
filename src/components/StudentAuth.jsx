import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";
import { auth, provider, db } from "../firebase";

// --- Custom Toast Component ---
const MessageToast = ({ message }) => {
  if (!message) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-999 p-4 rounded-lg shadow-xl text-white transition-opacity duration-300 ${
        message.type === "success" ? "bg-blue-600" : "bg-red-600"
      }`}
    >
      {message.text}
    </div>
  );
};

const StudentAuth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();

  const showMessage = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  // --- Handle Email/Password Auth ---
  const handleAuth = async (e) => {
    e.preventDefault();

    if (isSignUp && password !== verifyPassword) {
      showMessage("Passwords do not match!", "error");
      return;
    }

    try {
      if (isSignUp) {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);

        await setDoc(doc(db, "users", userCred.user.uid), {
          fullName,
          email: userCred.user.email,
        });

        showMessage("Account created successfully! Redirecting...", "success");
        setFullName("");
        setEmail("");
        setPassword("");
        setVerifyPassword("");
        navigate("/dashboard");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        showMessage("Login successful! Redirecting...", "success");
        navigate("/dashboard");
      }
    } catch (err) {
      console.error(err);
      showMessage(err.message || "Authentication failed.", "error");
    }
  };

  // --- Handle Google Sign-in ---
  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      await setDoc(doc(db, "users", result.user.uid), {
        fullName: result.user.displayName,
        email: result.user.email,
      });
      showMessage("Signed in with Google! Redirecting...", "success");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      showMessage(err.message || "Google sign-in failed.", "error");
    }
  };

  return (
       <div className="flex items-center justify-center min-h-screen bg-linear-to-b from-blue-200 to-white font-sans p-4">
      
      <MessageToast message={message} />

      <div className="flex items-center justify-center min-h-screen p-4">

        <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md text-center border-t-8 border-blue-600 transition duration-300 hover:shadow-3xl transform hover:scale-[1.01]">

          <h1 className="text-4xl font-extrabold text-blue-800 mb-6">
            {isSignUp ? "Create Student Account" : "Student Login"}
          </h1>

          <form onSubmit={handleAuth} className="space-y-4">
            {isSignUp && (
              <input
                type="text"
                placeholder="Full Name"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition duration-150 shadow-sm hover:border-blue-400"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email Address"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition duration-150 shadow-sm hover:border-blue-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition duration-150 shadow-sm hover:border-blue-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {isSignUp && (
              <input
                type="password"
                placeholder="Verify Password"
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition duration-150 shadow-sm hover:border-blue-400"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                required
              />
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition duration-200 ease-in-out transform hover:scale-[1.01] shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              {isSignUp ? "Sign Up" : "Sign In"}
            </button>
          </form>

          <div className="flex items-center my-6">
            <hr className="grow border-gray-200" />
            <span className="px-3 text-sm text-gray-500 font-medium">OR</span>
            <hr className="grow border-gray-200" />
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

          <p className="mt-6 text-gray-500 text-sm">
            {isSignUp ? "Already have an account?" : "Don’t have an account?"}{" "}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-blue-600 font-bold hover:text-blue-700 transition duration-150 hover:underline focus:outline-none"
            >
              {isSignUp ? "Sign In" : "Sign Up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentAuth;
