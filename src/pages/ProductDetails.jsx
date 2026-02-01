import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { ArrowLeft, Check, Loader } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          console.log("No such product!");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // --- WHATSAPP LOGIC (Updated for Clickable Link) ---
  const handleBuyOnWhatsApp = () => {
    if (!product) return;

    const phoneNumber = import.meta.env.VITE_SHOP_WHATSAPP;
    const currentUrl = window.location.href; // Page ka link

    // Message Format: Link ko new line pe daala hai taaki clear dikhe
    const message = `Hello Culture Kicks! 👟\n\nI want to buy this product:\n\n*Name:* ${product.name}\n*Price:* ${product.price}\n\n*Product Link:*\n${currentUrl}\n\nPlease check availability.`;

    // WhatsApp URL Open karega
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader className="animate-spin" /></div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found.</div>;

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-black selection:text-white pt-24 pb-12">
      
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Back Button */}
        <Link to="/collection" className="inline-flex items-center gap-2 text-gray-500 hover:text-black mb-8 transition-colors font-bold text-sm uppercase tracking-wider">
          <ArrowLeft size={16} /> Back to Collection
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          {/* --- Left: Product Image --- */}
          <div className="bg-gray-50 rounded-[2.5rem] p-8 lg:p-12 shadow-inner">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-auto object-cover rounded-2xl drop-shadow-2xl hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* --- Right: Details --- */}
          <div>
            <h1 className="text-4xl lg:text-5xl font-black text-gray-900 leading-tight mb-2 tracking-tight">
              {product.name}
            </h1>
            <p className="text-2xl text-gray-400 font-bold mb-6 tracking-wide">
              {product.price}
            </p>

            <div className="prose prose-sm text-gray-500 mb-8 leading-relaxed">
              {product.description || "Premium quality sneakers curated for the culture."}
            </div>

            {/* WHATSAPP BUY BUTTON */}
            <button 
              onClick={handleBuyOnWhatsApp}
              className="w-full bg-[#111] text-white py-5 rounded-full text-lg font-bold shadow-xl shadow-gray-200 hover:bg-black hover:scale-[1.02] active:scale-95 transition-all mb-8 flex items-center justify-center gap-2"
            >
              Buy Now on WhatsApp
            </button>

            {/* Trust Badges */}
            <div className="space-y-3 text-sm font-medium text-gray-400">
              <div className="flex items-center gap-3">
                <Check size={18} className="text-green-500" /> 100% Original Premium Quality
              </div>
              <div className="flex items-center gap-3">
                <Check size={18} className="text-green-500" /> Fast Delivery Available
              </div>
              <div className="flex items-center gap-3">
                <Check size={18} className="text-green-500" /> Easy Returns & Exchange
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

export default ProductDetails;