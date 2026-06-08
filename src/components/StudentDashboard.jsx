// src/components/StudentDashboard.jsx
import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import { doc, setDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [appData, setAppData] = useState(undefined);
  const [formData, setFormData] = useState({
    fullName: "",
    dob: "",
    phone: "",
    address: "",
    mathHS: "",
    scienceHS: "",
    englishHS: "",
    hindiHS: "",
    physics12: "",
    chemistry12: "",
    math12: "",
    total12: "",
    branch1: "",
    branch2: "",
  });
  const [receiptFile, setReceiptFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Generate Offer Letter PDF
  const generateOfferLetter = () => {
    if (!appData) return;

    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("INNOVATECH UNIVERSITY", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text("Admissions Office", 105, 28, { align: "center" });
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 40);
    doc.text(`Ref: IU/ADM/2025/${appData.admissionId || "EADM908435"}`, 20, 48);

    doc.text(`To:`, 20, 60);
    doc.text(`${appData.fullName || ""}`, 40, 60);
    doc.text(`${appData.address || ""}`, 40, 68);

    doc.setFontSize(14);
    doc.text("OFFER OF ADMISSION (FULL-TIME)", 105, 88, { align: "center" });

    doc.setFontSize(12);
    doc.text(`Program: ${appData.allocatedBranch || appData.branch1 || ""}`, 20, 100);
    doc.text("Academic Year: 2025–2026", 20, 108);
    doc.text(`Admission ID: ${appData.admissionId || "EADM908435"}`, 20, 116);
    doc.text("Total Fees (annual): Rs. 60,000 (Rupees Sixty Thousand only)", 20, 124);

    doc.text(`Dear ${appData.fullName || ""},`, 20, 140);
    doc.text(
      "On behalf of Innovatech University, I am pleased to inform you that you have been offered admission to the B.Tech program for the 2025–2026 academic year.",
      20,
      148,
      { maxWidth: 170 }
    );

    doc.text("Next Steps — Enrollment and Reporting:", 20, 168);
    const stepsList = [
      "Report in person to the Admissions Office, Innovatech University, by 23 Nov 2025.",
      "Pay the enrollment deposit / fees.",
      "Submit originals of Class X and Class XII mark sheets.",
      "Submit Transfer / Leaving Certificate (if applicable).",
      "Submit Proof of identity (Aadhaar / Passport / Driving Licence).",
      "Provide 2 passport-size photographs.",
      "Complete student registration and provide fee proof."
    ];
    stepsList.forEach((step, i) => {
      doc.text(`${i + 1}. ${step}`, 25, 178 + i * 8, { maxWidth: 165 });
    });

    doc.text(
      "This offer is conditional upon successful verification of the documents and receipt of the required fees.",
      20,
      240,
      { maxWidth: 170 }
    );

    doc.text("Sincerely,", 20, 260);
    doc.text("Admissions Office", 20, 268);
    doc.text("Innovatech University", 20, 276);

    doc.save(`OfferLetter_${appData.fullName || "Student"}.pdf`);
  };

  // Auth & fetch application
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      if (u) {
        setUser(u);
        const docRef = doc(db, "applications", u.uid);
        onSnapshot(docRef, (snapshot) => {
          if (snapshot.exists()) {
            setAppData(snapshot.data());
          } else {
            setAppData(null);
          }
        });
      } else {
        navigate("/student");
      }
    });
    return unsubscribe;
  }, [navigate]);

  // Form handling
  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = { ...formData, [name]: value };

    if (["physics12", "chemistry12", "math12"].includes(name)) {
      const physics = parseFloat(updatedForm.physics12) || 0;
      const chemistry = parseFloat(updatedForm.chemistry12) || 0;
      const math = parseFloat(updatedForm.math12) || 0;
      updatedForm.total12 = physics + chemistry + math;
    }

    setFormData(updatedForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      await setDoc(doc(db, "applications", user.uid), {
        ...formData,
        email: user.email,
        status: "Application Submitted - Waiting for Branch Allocation",
        timestamp: new Date(),
      });
      alert("✅ Application Submitted Successfully!");
    } catch (err) {
      console.error(err);
      alert("❌ Something went wrong while submitting.");
    }
    setLoading(false);
  };

  const handleDecision = async (decision) => {
    if (!user) return;
    const newStatus =
      decision === "accept"
        ? "Branch Accepted - Proceed to Payment"
        : "Branch Rejected - Process Closed";
    await updateDoc(doc(db, "applications", user.uid), { status: newStatus });
    alert(`✅ You have ${decision === "accept" ? "accepted" : "rejected"} the branch.`);
  };

  const handleReceiptUpload = async () => {
    if (!user) return;
    if (!receiptFile) {
      alert("Please select a file first!");
      return;
    }
    const fileType = receiptFile.type;
    if (!["image/png", "image/jpeg"].includes(fileType)) {
      alert("❌ Only PNG or JPG images are allowed!");
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, "applications", user.uid), {
        paymentReceipt: receiptFile.name,
        status: "Payment Submitted - Waiting for Verification",
      });
      alert("✅ Payment submitted!");
      setReceiptFile(null);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to upload payment receipt.");
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/student", { replace: true });
  };

  // Progress steps
  const steps = [
    "Application Submitted",
    "Waiting for Branch Allocation",
    "Branch Allocated",
    "Branch Accepted",
    "Payment Verified",
    "Offer Letter Generated",
  ];
  let progressIndex = -1;
  if (appData?.status) {
    progressIndex = steps.findIndex((step) => appData.status === step);
    if (appData.status === "Payment Verified") {
      progressIndex = steps.indexOf("Offer Letter Generated");
    }
  }

  // Render
  if (appData === undefined) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-blue-700 text-xl">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="justify-center min-h-screen bg-linear-to-b from-gray-100 to-white font-sans p-4">
      {/* Header */}
      <div className="flex justify-between items-center bg-white shadow-2xl border-t-4 border-blue-600 rounded-xl px-6 py-4 mb-6">
        <h1 className="text-2xl font-bold text-blue-700">
          Welcome, {user?.displayName || formData.fullName || "Student"}
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>

      {/* Application Form */}
      {!appData && (
        <form
          onSubmit={handleSubmit}
          className="bg-white shadow-2xl border-t-4 border-blue-600 rounded-2xl p-8 space-y-10 w-full md:w-4/5 mx-auto"
        >
          <h2 className="text-3xl font-semibold text-blue-700 text-center mb-8">
            Student Information Form
          </h2>
          {/* Form fields... same as before */}
          {/* Personal Information */}
<div>
  <h3 className="text-xl font-semibold mb-4">👤 Personal Information</h3>
  <div className="grid md:grid-cols-2 gap-6">
    {/* Full Name */}
    <div>
      <label className="block text-sm font-medium mb-1">Full Name</label>
      <input
        name="fullName"
        placeholder="Full Name"
        className="p-3 border rounded-lg w-full"
        value={formData.fullName}
        onChange={handleChange}
        required
      />
    </div>
    {/* Date of Birth */}
    <div>
      <label className="block text-sm font-medium mb-1">Date of Birth</label>
      <input
        name="dob"
        type="date"
        className="p-3 border rounded-lg w-full"
        value={formData.dob}
        onChange={handleChange}
        required
      />
    </div>
    {/* Phone */}
    <div>
      <label className="block text-sm font-medium mb-1">Phone Number</label>
      <input
        name="phone"
        placeholder="Phone Number"
        className="p-3 border rounded-lg w-full"
        value={formData.phone}
        onChange={handleChange}
        required
      />
    </div>
    {/* Address */}
    <div>
      <label className="block text-sm font-medium mb-1">Address</label>
      <input
        name="address"
        placeholder="Address"
        className="p-3 border rounded-lg w-full"
        value={formData.address}
        onChange={handleChange}
        required
      />
    </div>
  </div>
</div>

{/* High School Marks */}
<div>
  <h3 className="text-xl font-semibold mb-4">🏫 High School Marks</h3>
  <div className="grid md:grid-cols-2 gap-6">
    <div>
      <label className="block text-sm font-medium mb-1">Mathematics</label>
      <input
        name="mathHS"
        placeholder="Mathematics"
        className="p-3 border rounded-lg w-full"
        value={formData.mathHS}
        onChange={handleChange}
        required
      />
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">Science</label>
      <input
        name="scienceHS"
        placeholder="Science"
        className="p-3 border rounded-lg w-full"
        value={formData.scienceHS}
        onChange={handleChange}
        required
      />
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">English</label>
      <input
        name="englishHS"
        placeholder="English"
        className="p-3 border rounded-lg w-full"
        value={formData.englishHS}
        onChange={handleChange}
        required
      />
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">Hindi</label>
      <input
        name="hindiHS"
        placeholder="Hindi"
        className="p-3 border rounded-lg w-full"
        value={formData.hindiHS}
        onChange={handleChange}
        required
      />
    </div>
  </div>
</div>

{/* 10+2 Marks */}
<div>
  <h3 className="text-xl font-semibold mb-4">🎓 10+2 Marks</h3>
  <div className="grid md:grid-cols-2 gap-6">
    <div>
      <label className="block text-sm font-medium mb-1">Physics</label>
      <input
        name="physics12"
        placeholder="Physics"
        className="p-3 border rounded-lg w-full"
        value={formData.physics12}
        onChange={handleChange}
        required
      />
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">Chemistry</label>
      <input
        name="chemistry12"
        placeholder="Chemistry"
        className="p-3 border rounded-lg w-full"
        value={formData.chemistry12}
        onChange={handleChange}
        required
      />
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">Mathematics</label>
      <input
        name="math12"
        placeholder="Mathematics"
        className="p-3 border rounded-lg w-full"
        value={formData.math12}
        onChange={handleChange}
        required
      />
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">Total Marks</label>
      <input
        name="total12"
        placeholder="Total Marks"
        className="p-3 border rounded-lg w-full bg-gray-100"
        value={formData.total12}
        readOnly
      />
    </div>
  </div>
</div>

{/* Branch Preferences */}
<div>
  <h3 className="text-xl font-semibold mb-4">📝 Branch Preferences</h3>
  <div className="grid md:grid-cols-2 gap-6">
    <div>
      <label className="block text-sm font-medium mb-1">First Preference</label>
      <select
        name="branch1"
        className="p-3 border rounded-lg w-full"
        value={formData.branch1}
        onChange={handleChange}
        required
      >
        <option value="">Select Branch</option>
        <option value="Computer Science">Computer Science</option>
        <option value="Electrical">Electrical</option>
        <option value="Mechanical">Mechanical</option>
        <option value="Civil">Civil</option>
        <option value="IT">IT</option>
      </select>
    </div>

    <div>
      <label className="block text-sm font-medium mb-1">Second Preference</label>
      <select
        name="branch2"
        className="p-3 border rounded-lg w-full"
        value={formData.branch2}
        onChange={handleChange}
        required
      >
        <option value="">Select Branch</option>
        <option value="Computer Science">Computer Science</option>
        <option value="Electrical">Electrical</option>
        <option value="Mechanical">Mechanical</option>
        <option value="Civil">Civil</option>
        <option value="IT">IT</option>
      </select>
    </div>
  </div>
</div>
          {/* Submit */}
          <div className="text-center">
            <button
              type="submit"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-blue-700 transition"
            >
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          </div>

        </form>
      )}

      {/* Progress Tracker */}
      {appData && (
        <div className="bg-white shadow-2xl border-t-4 border-blue-600 rounded-2xl p-8 w-full md:w-4/5 mx-auto mb-10">
          <h2 className="text-xl font-semibold mb-6 text-center text-gray-800">
            Application Progress
          </h2>
          <div className="relative flex justify-between items-center w-full mx-auto mt-4">
            {steps.map((step, index) => (
              <div key={index} className="flex-1 relative text-center">
                <div
                  className={`relative z-10 w-6 h-6 mx-auto rounded-full border-4 transition-all duration-300 ${
                    index <= progressIndex
                      ? "bg-blue-600 border-blue-600 scale-110"
                      : "bg-gray-300 border-gray-300"
                  }`}
                ></div>
                {index < steps.length - 1 && (
                  <div
                    className={`absolute top-3 left-1/2 w-full h-1 rounded-full ${
                      index < progressIndex ? "bg-blue-600" : "bg-gray-300"
                    } z-0`}
                  ></div>
                )}
                <p
                  className={`mt-3 text-sm font-semibold ${
                    index <= progressIndex ? "text-blue-700" : "text-gray-400"
                  }`}
                >
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Application Status & Offer Letter */}
      {appData && (
        <div className="bg-white shadow-2xl border-t-4 border-blue-600 rounded-xl p-6 w-full md:w-4/5 mx-auto mt-8 space-y-4">
          <h2 className="text-xl font-semibold mb-3 text-blue-700">
            Application Status
          </h2>
          <p className="text-gray-800 mb-3">
            Current Status:{" "}
            <span className="font-semibold text-green-700">
              {appData.status || "Not Submitted"}
            </span>
          </p>

          {/* Allocated Branch */}
          {appData.allocatedBranch && appData.status?.includes("Allocated") && (
            <div className="mt-4">
              <p className="mb-3">
                Allocated Branch:{" "}
                <span className="font-semibold text-blue-700">{appData.allocatedBranch}</span>
              </p>
              <button
                onClick={() => handleDecision("accept")}
                className="bg-green-600 text-white px-4 py-2 rounded mr-2 hover:bg-green-700"
              >
                Accept
              </button>
              <button
                onClick={() => handleDecision("reject")}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Reject
              </button>
            </div>
          )}

          {/* Payment Upload */}
          {appData.status?.includes("Payment") && !appData.paymentReceipt && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2 text-blue-700">Upload Payment Receipt:</h3>
              <input
                type="file"
                accept="image/png, image/jpeg"
                onChange={(e) => setReceiptFile(e.target.files[0])}
                className="mb-3"
              />
              <button
                onClick={handleReceiptUpload}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                disabled={loading}
              >
                {loading ? "Uploading..." : "Submit Payment"}
              </button>
            </div>
          )}

          {/* Offer Letter */}
          {appData.status?.includes("Payment Verified") && (
            <div className="mt-6">
              <button
                onClick={generateOfferLetter}
                className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
              >
                Download Offer Letter 
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
