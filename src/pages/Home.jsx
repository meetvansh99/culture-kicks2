import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { ArrowRight, Zap, TrendingUp } from 'lucide-react';

const Home = () => {
  const [heroData, setHeroData] = useState({
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=2224&auto=format&fit=crop",
    price: "₹14,999"
  });

  useEffect(() => {
    const fetchHero = async () => {
      try {
        const docRef = doc(db, "site_settings", "hero");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setHeroData({
            imageUrl: data.imageUrl || heroData.imageUrl,
            price: data.price || "₹14,999"
          });
        }
      } catch (error) {
        console.error("Error fetching hero image:", error);
      }
    };
    fetchHero();
  }, []);

  // Helper function to ensure Rupee symbol is always there
  const formatPrice = (priceString) => {
    if (!priceString) return "";
    // Agar '₹' pehle se hai toh wahi return karo, nahi toh laga do
    return priceString.toString().includes('₹') ? priceString : `₹${priceString}`;
  };

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden selection:bg-black selection:text-white">
      
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-[95vh] flex items-center pt-32 pb-12 lg:pt-20 overflow-hidden">
        
        {/* --- 1. ANIMATED GRID BACKGROUND --- */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-white"></div>
          <div className="absolute inset-0 animate-grid-flow opacity-60"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-blue-50/50 rounded-full blur-[120px] mix-blend-multiply"></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 w-full relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* --- Right Image (MOBILE: Show First) --- */}
          <div className="lg:col-span-5 relative flex justify-center perspective-1000 z-10 order-1 lg:order-2 mb-8 lg:mb-0">
             
             {/* Shadow/Glow */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-gray-200 to-gray-100 blur-3xl rounded-full -z-10 opacity-70"></div>

             <div className="relative group w-[85%] sm:w-[70%] lg:w-[110%] max-w-md mx-auto">
                
                {/* Image */}
                <img 
                  src={heroData.imageUrl} 
                  alt="Hero Sneaker" 
                  className="relative w-full h-auto object-cover rounded-3xl animate-float drop-shadow-[0_35px_35px_rgba(0,0,0,0.15)] transform transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1 border border-white/50"
                />
                
                {/* Price Badge (FIXED: Added Rupee Symbol Logic) */}
                <div className="absolute -bottom-6 -right-2 lg:-bottom-10 lg:-right-12 bg-white/90 backdrop-blur-xl p-4 lg:p-5 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white z-30 flex flex-col items-start animate-bounce-slow delay-700">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-20"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-black"></span>
                    </span>
                    <p className="text-[10px] lg:text-xs text-gray-500 font-bold uppercase tracking-wider">Trending Now</p>
                  </div>
                  
                  {/* YAHAN FIX KIYA HAI: formatPrice function use kiya */}
                  <p className="text-xl lg:text-3xl font-black text-gray-900 leading-none tracking-tight">
                    {formatPrice(heroData.price)}
                  </p>
                
                </div>

                 {/* Decorative Icon */}
                 <div className="absolute -top-6 -left-6 lg:-top-10 lg:-left-10 p-2 lg:p-3 bg-white rounded-2xl shadow-lg border border-gray-100 animate-float hidden sm:block hover:rotate-12 transition-transform" style={{animationDelay: '1s'}}>
                    <TrendingUp size={20} className="text-black lg:w-6 lg:h-6" />
                 </div>
             </div>
          </div>

          {/* --- Left Content (MOBILE: Show Second) --- */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left z-20 order-2 lg:order-1">
            
            {/* Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-full text-[10px] lg:text-xs font-bold tracking-widest mb-6 uppercase shadow-xl shadow-gray-300 transform hover:scale-105 transition-transform duration-300 cursor-default">
              <Zap size={12} className="fill-white text-white animate-pulse" />
              New Season 2026
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-7xl lg:text-8xl xl:text-[7rem] font-black text-gray-900 leading-[0.9] tracking-tighter mb-6 relative select-none">
              
              <span className="block relative z-10 text-black drop-shadow-sm">DEFINE</span>
              
              <span 
                className="relative z-20 block transition-all duration-500 hover:text-black text-transparent cursor-default mt-2"
                style={{ WebkitTextStroke: '1.5px black' }}
              >
                YOUR CULTURE.
              </span>

            </h1>

            <p className="text-sm lg:text-lg text-gray-500 mb-8 max-w-xs lg:max-w-md font-medium leading-relaxed">
              Curating the rarest kicks for the trendsetters. Don't just wear shoes, make a statement.
            </p>

            {/* Buttons */}
            <div className="w-full sm:w-auto">
              <Link to="/collection" className="group relative px-8 py-4 lg:px-10 lg:py-5 bg-black text-white rounded-full text-base lg:text-lg font-bold overflow-hidden shadow-2xl shadow-gray-400/50 flex items-center justify-center gap-3 transition-all hover:scale-105 active:scale-95 w-full sm:w-auto hover:shadow-black/30">
                <span className="relative z-10">Explore Collection</span>
                <ArrowRight size={20} className="relative z-10 group-hover:translate-x-1 transition-transform"/>
                <div className="absolute inset-0 bg-white/10 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* --- MARQUEE STRIP (Black & White) --- */}
      <div className="bg-black py-3 lg:py-5 overflow-hidden border-t border-gray-900 relative z-10">
        <div className="flex whitespace-nowrap gap-10 lg:gap-16 animate-marquee text-white font-black text-xl lg:text-2xl uppercase tracking-widest select-none opacity-90">
            <span>Nike • Adidas • Jordan • Yeezy • Puma • New Balance</span>
            <span>Nike • Adidas • Jordan • Yeezy • Puma • New Balance</span>
            <span>Nike • Adidas • Jordan • Yeezy • Puma • New Balance</span>
        </div>
      </div>

    </div>
  );
};

export default Home;