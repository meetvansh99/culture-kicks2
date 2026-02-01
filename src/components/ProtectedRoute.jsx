import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../utils/firebase';

const ProtectedRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Firebase listener: Yeh check karta hai ki user pehle se login hai ya nahi
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Jab tak check ho raha hai, Loading dikhao
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center font-bold text-gray-400">Checking access...</div>;
  }

  // Agar user nahi mila, toh Login page par bhej do
  if (!user) {
    return <Navigate to="/admin-login" replace />;
  }

  // Agar user hai, toh Dashboard dikhao
  return children;
};

export default ProtectedRoute;