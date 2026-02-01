import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Contact click par footer pe scroll karega
  const scrollToFooter = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    setIsOpen(false);
  };

  return (
    // 'top-4' aur 'left-0 right-0' se ye hawa mein float karega
    <nav className="fixed top-4 left-0 right-0 z-50 px-4 md:px-6">
      
      {/* --- FLOATING GLASS ISLAND (Sexy Radius Fixed) --- */}
      <div className="max-w-7xl mx-auto bg-white/70 backdrop-blur-xl border border-white/50 shadow-lg shadow-gray-200/20 rounded-full px-6 py-3 flex justify-between items-center transition-all duration-300">

        {/* LOGO */}
        <Link to="/" className="text-xl md:text-2xl font-black tracking-tighter text-gray-900 flex items-center gap-1">
          Culture Kicks<span className="text-blue-600">.</span>
        </Link>

        {/* DESKTOP MENU (Contact Added Back) */}
        <div className="hidden md:flex gap-8 items-center font-bold text-xs md:text-sm uppercase tracking-wider text-gray-500">
          <Link to="/" className="hover:text-black hover:scale-105 transition-all">Home</Link>
          <Link to="/collection" className="hover:text-black hover:scale-105 transition-all">Collection</Link>
          <button onClick={scrollToFooter} className="hover:text-black hover:scale-105 transition-all uppercase">Contact</button>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button className="md:hidden text-black p-1" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* --- MOBILE MENU DROPDOWN (Floating below) --- */}
      {isOpen && (
        <div className="absolute top-20 left-4 right-4 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 p-6 flex flex-col items-center gap-6 font-black text-xl uppercase tracking-widest animate-in slide-in-from-top-5 z-40">
          <Link to="/" onClick={() => setIsOpen(false)} className="hover:text-blue-600">Home</Link>
          <Link to="/collection" onClick={() => setIsOpen(false)} className="hover:text-blue-600">Collection</Link>
          <button onClick={scrollToFooter} className="hover:text-blue-600 uppercase">Contact</button>
        </div>
      )}

    </nav>
  );
};

export default Navbar;