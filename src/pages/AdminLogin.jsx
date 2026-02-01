import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../utils/firebase';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Login Success -> Go to Dashboard
      navigate('/admin-dashboard');
    } catch (err) {
      setError("Invalid Admin Credentials!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-gray-100">
        
        <h2 className="text-2xl font-black text-center mb-6 text-gray-900">Admin Panel</h2>
        
        {error && <p className="bg-red-50 text-red-500 text-sm p-3 rounded-lg mb-4 text-center">{error}</p>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
            <input 
              type="email" 
              required
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              required
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-transform active:scale-95"
          >
            Enter Dashboard
          </button>
        </form>

        <button 
          onClick={() => navigate('/')}
          className="w-full text-center text-sm text-gray-400 mt-6 hover:text-gray-600"
        >
          Cancel & Go Home
        </button>

      </div>
    </div>
  );
};

export default AdminLogin;