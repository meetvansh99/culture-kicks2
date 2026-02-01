import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore'; 
import { db } from '../utils/firebase'; 

const Collection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));
        const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(list);
      } catch (error) { console.error("Error", error); } 
      finally { setLoading(false); }
    };
    fetchProducts();
  }, []);

  const handleBuyNow = (product) => {
    const phone = import.meta.env.VITE_SHOP_WHATSAPP;
    const message = `Hi Culture Kicks, I want to buy: ${product.name} - ${product.price}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const filteredProducts = category === 'All' ? products : products.filter(p => p.category === category);
  const categories = ["All", "Sneakers", "Casual", "Sports", "Boots"];

  return (
    <div className="min-h-screen px-4 md:px-6 py-20 md:py-24 max-w-7xl mx-auto">
      
      {/* Title */}
      <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 tracking-tight text-gray-900">
        Our Collection
      </h2>

      {/* Filter Buttons */}
      <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-10">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 text-sm rounded-full border transition-all ${
              category === cat ? "bg-black text-white" : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading kicks...</div>
      ) : (
        
        /* --- GRID FIX IS HERE --- */
        /* grid-cols-2 for mobile, grid-cols-4 for desktop */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
          
          {filteredProducts.map((product) => (
            <div key={product.id} className="group relative bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
              
              {/* Image */}
              <div className="h-40 md:h-64 overflow-hidden bg-gray-100 relative">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              {/* Info */}
              <div className="p-3 md:p-5 text-center flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="text-sm md:text-lg font-bold text-gray-900 mb-1 leading-tight">{product.name}</h3>
                  <p className="text-gray-500 font-medium text-xs md:text-base mb-3">{product.price}</p>
                </div>
                
                {/* Buttons */}
                <div className="flex flex-col md:flex-row gap-2 justify-center mt-auto">
                  <Link 
                    to={`/product/${product.id}`}
                    className="w-full px-3 py-1.5 md:py-2 text-xs md:text-sm font-semibold border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    View
                  </Link>
                  <button 
                    onClick={() => handleBuyNow(product)}
                    className="w-full px-3 py-1.5 md:py-2 text-xs md:text-sm font-semibold bg-black text-white rounded-lg hover:bg-gray-800"
                  >
                    Buy
                  </button>
                </div>
              </div>

            </div>
          ))}

          {!loading && filteredProducts.length === 0 && (
            <div className="col-span-full text-center py-10 text-gray-400">No products found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Collection;