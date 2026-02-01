import React, { useState } from 'react';
import { Instagram, Phone, MapPin, Lock, MessageCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Footer = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  // ENV se details le rahe hain
  const instagram = import.meta.env.VITE_SHOP_INSTAGRAM;
  const whatsapp = import.meta.env.VITE_SHOP_WHATSAPP;
  const locationUrl = import.meta.env.VITE_SHOP_LOCATION;
  const mobile = import.meta.env.VITE_SHOP_MOBILE;
  const adminPass = import.meta.env.VITE_ADMIN_UNLOCK_PASSWORD;

  const handleAdminAccess = (e) => {
    e.preventDefault();
    if (password === adminPass) {
      setShowLogin(false);
      navigate('/admin-login'); // Correct password -> Go to Admin Login
    } else {
      alert("Wrong Password!");
    }
  };

  // --- GLOW CONFIGURATION & WHATSAPP MESSAGE ---
  const socials = [
    {
      id: 1,
      icon: <Instagram size={20} />,
      link: `https://instagram.com/${instagram}`,
      label: "Instagram",
      // Pink Glow
      style: "hover:text-pink-600 hover:bg-pink-50 hover:shadow-[0_0_20px_rgba(219,39,119,0.5)] hover:border-pink-200"
    },
    {
      id: 2,
      icon: <MessageCircle size={20} />,
      // UPDATED LINK WITH PRE-FILLED MESSAGE
      link: `https://wa.me/${whatsapp}?text=Hello%20Culture%20Kicks%2C%20I%20want%20to%20inquire%20about%20your%20premium%20collection!%20%F0%9F%91%9F`,
      label: "WhatsApp",
      // Green Glow
      style: "hover:text-green-600 hover:bg-green-50 hover:shadow-[0_0_20px_rgba(22,163,74,0.5)] hover:border-green-200"
    },
    {
      id: 3,
      icon: <Phone size={20} />,
      link: `tel:${mobile}`,
      label: "Call",
      // Blue Glow
      style: "hover:text-blue-600 hover:bg-blue-50 hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:border-blue-200"
    },
    {
      id: 4,
      icon: <MapPin size={20} />,
      link: locationUrl,
      label: "Location",
      // Red Glow
      style: "hover:text-red-600 hover:bg-red-50 hover:shadow-[0_0_20px_rgba(220,38,38,0.5)] hover:border-red-200"
    }
  ];

  return (
    <footer className="bg-white border-t border-gray-100 py-12 mt-20 relative">
      <div className="max-w-7xl mx-auto px-6 text-center">
        
        {/* Brand */}
        <h2 className="text-3xl font-black tracking-tighter text-gray-900 mb-8">
          Culture Kicks.
        </h2>

        {/* Social Icons (GLOW EFFECT ADDED) */}
        <div className="flex justify-center gap-6 mb-8">
          {socials.map((item) => (
            <a 
              key={item.id}
              href={item.link} 
              target="_blank" 
              rel="noreferrer" 
              className={`w-12 h-12 rounded-full border border-gray-100 bg-white flex items-center justify-center text-gray-400 transition-all duration-300 transform hover:-translate-y-2 hover:scale-110 ${item.style}`}
              title={item.label}
            >
              {item.icon}
            </a>
          ))}
        </div>

        <p className="text-gray-400 text-sm">
          © {new Date().getFullYear()} Culture Kicks. All rights reserved.
        </p>

        {/* SECRET ADMIN LOCK (Bottom Right) */}
        <button 
          onClick={() => setShowLogin(true)}
          className="absolute bottom-4 right-4 text-gray-300 hover:text-gray-900 transition-colors"
        >
          <Lock size={16} />
        </button>

      </div>

      {/* PASSWORD POPUP MODAL */}
      {showLogin && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-sm relative">
            
            <button 
              onClick={() => setShowLogin(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
            >
              <X size={20} />
            </button>

            <h3 className="text-xl font-bold mb-4">Admin Access</h3>
            <form onSubmit={handleAdminAccess}>
              <input 
                type="password" 
                placeholder="Enter Unlock Password" 
                className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-black"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
              <button type="submit" className="w-full bg-black text-white py-3 rounded-lg font-bold">
                Unlock
              </button>
            </form>

          </div>
        </div>
      )}

    </footer>
  );
};

export default Footer;