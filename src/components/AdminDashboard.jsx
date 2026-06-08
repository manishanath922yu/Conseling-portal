// src/components/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
// ADDED getDoc for reading the admin role document
import { collection, getDocs, updateDoc, doc, getDoc } from "firebase/firestore"; 
import { auth, db } from "../firebase";
// ADDED onAuthStateChanged for real-time authentication checks
import { signOut, onAuthStateChanged } from "firebase/auth"; 
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true); // State to manage auth check and loading
    const navigate = useNavigate();

    // 1. Fetch students from Firestore (Called only after admin is verified)
    const fetchStudents = async () => {
        try {
            const querySnapshot = await getDocs(collection(db, "applications"));
            const studentList = querySnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            // Sort by total12 descending
            studentList.sort((a, b) => (b.total12 || 0) - (a.total12 || 0));
            setStudents(studentList);
        } catch (error) {
            console.error("Error fetching students:", error);
            // This is where permission-denied would show if rules are wrong
        }
    };

    // 2. AUTHENTICATION AND ROLE CHECK
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                // Case 1: No user is logged in
                navigate("/admin", { replace: true });
                setLoading(false);
                return;
            }

            // Case 2: User is logged in, check for Admin role
            try {
                const adminDocRef = doc(db, "admins", user.uid);
                const adminDoc = await getDoc(adminDocRef);

                if (adminDoc.exists()) {
                    // Admin verified: Proceed to fetch data
                    fetchStudents();
                } else {
                    // Logged in but NOT an Admin (e.g., a student)
                    console.log("User logged in, but not an admin. Logging out.");
                    await signOut(auth); // Force log out
                    navigate("/admin", { replace: true });
                }
            } catch (error) {
                console.error("Admin verification error:", error);
                // On error, treat as unverified
                await signOut(auth);
                navigate("/admin", { replace: true });
            } finally {
                setLoading(false);
            }
        });

        // Cleanup the listener when the component unmounts
        return () => unsubscribe();
    }, [navigate]);

    // Allocate branch
    const handleAllocate = async (studentId, branch) => {
        const studentRef = doc(db, "applications", studentId);
        await updateDoc(studentRef, {
            status: "Branch Allocated",
            allocatedBranch: branch,
        });

        // Update local state
        setStudents((prev) =>
            prev.map((stu) =>
                stu.id === studentId
                    ? { ...stu, status: "Branch Allocated", allocatedBranch: branch }
                    : stu
            )
        );

        alert(`Branch ${branch} allocated successfully!`);
    };

    // Verify payment
    const handleVerifyPayment = async (studentId) => {
        const studentRef = doc(db, "applications", studentId);
        await updateDoc(studentRef, {
            status: "Payment Verified",
            offerLetter: "Offer Letter Generated",
        });

        // Update local state
        setStudents((prev) =>
            prev.map((stu) =>
                stu.id === studentId
                    ? { ...stu, status: "Payment Verified", offerLetter: "Offer Letter Generated" }
                    : stu
            )
        );

        alert("✅ Payment verified successfully!");
    };

    // Logout and redirect to /admin
    const handleLogout = async () => {
        await signOut(auth);
        navigate("/admin", { replace: true });
    };

    // 3. CONDITIONAL RENDERING
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <h1 className="text-2xl font-bold text-green-700">Verifying Admin Access...</h1>
            </div>
        );
    }
    
    // Check if the student data is empty and the component is not loading
    if (students.length === 0 && !loading) {
        // You might want to display a different table header here if the fetched table is the issue
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                 <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-green-700">Welcome, Admin</h1>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    >
                      Logout
                    </button>
                  </div>
                <h2 className="text-xl font-semibold mb-4">Student Applications</h2>
                {/* Students Table - Showing your defined structure */}
                <table className="min-w-full bg-white border border-gray-200 shadow-md rounded-lg">
                    <thead>
                        <tr className="bg-green-100">
                            <th className="py-2 px-4 border">Name</th>
                            <th className="py-2 px-4 border">Email</th>
                            <th className="py-2 px-4 border">Total Marks</th>
                            <th className="py-2 px-4 border">Rank</th>
                            <th className="py-2 px-4 border">Branch Choice 1</th>
                            <th className="py-2 px-4 border">Branch Choice 2</th>
                            <th className="py-2 px-4 border">Status</th>
                            <th className="py-2 px-4 border">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="text-center">
                            <td colSpan="8" className="border px-4 py-8 text-gray-500">
                                No student applications found.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        );
    }


    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-green-700">Admin Dashboard</h1>
                <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                    Logout
                </button>
            </div>

            <h2 className="text-xl font-semibold mb-4">Student Applications</h2>
            
            {/* Students Table */}
            <table className="min-w-full bg-white border border-gray-200 shadow-md rounded-lg">
                <thead>
                    <tr className="bg-green-100">
                        <th className="py-2 px-4 border">Name</th>
                        <th className="py-2 px-4 border">Email</th>
                        <th className="py-2 px-4 border">Total Marks</th>
                        <th className="py-2 px-4 border">Rank</th>
                        <th className="py-2 px-4 border">Branch Choice 1</th>
                        <th className="py-2 px-4 border">Branch Choice 2</th>
                        <th className="py-2 px-4 border">Status</th>
                        <th className="py-2 px-4 border">Action</th>
                    </tr>
                </thead>
                <tbody>
                    {students.map((student, index) => (
                        <tr key={student.id} className="text-center">
                            <td className="border px-4 py-2">{student.fullName || student.name}</td>
                            <td className="border px-4 py-2">{student.email}</td>
                            <td className="border px-4 py-2">{student.total12 || 0}</td>
                            <td className="border px-4 py-2">{index + 1}</td>
                            <td className="border px-4 py-2">{student.branch1}</td>
                            <td className="border px-4 py-2">{student.branch2}</td>
                            <td className="border px-4 py-2">{student.status}</td>
                            <td className="border px-4 py-2">
                                {/* Allocation buttons */}
                                {student.status === "Application Submitted - Waiting for Branch Allocation" && (
                                    <div className="flex flex-col space-y-1">
                                        {student.branch1 && (
                                            <button
                                                onClick={() => handleAllocate(student.id, student.branch1)}
                                                className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                                            >
                                                Allocate {student.branch1}
                                            </button>
                                        )}
                                        {student.branch2 && (
                                            <button
                                                onClick={() => handleAllocate(student.id, student.branch2)}
                                                className="px-3 py-1 bg-blue-400 text-white rounded hover:bg-blue-500"
                                            >
                                                Allocate {student.branch2}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Payment verification */}
                                {student.status === "Payment Submitted - Waiting for Verification" &&
                                    student.paymentReceipt && (
                                        <button
                                            onClick={() => handleVerifyPayment(student.id)}
                                            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                                        >
                                            Verify Payment
                                        </button>
                                    )}

                                {/* Offer letter */}
                                {student.status === "Payment Verified" && (
                                    <span className="text-green-600 font-semibold">Offer Letter Generated</span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminDashboard;