import React, { useState, useEffect } from 'react';
import { auth, db } from '../utils/firebase';
import { signOut } from 'firebase/auth';
import { collection, addDoc, getDocs, deleteDoc, updateDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { uploadToCloudinary } from '../utils/cloudinary';
import { useNavigate } from 'react-router-dom';
import { 
  Trash2, LogOut, Plus, Loader, LayoutTemplate, 
  Pencil, X, ShoppingBag, Image as ImageIcon, Menu 
} from 'lucide-react';

// --- IMAGE COMPRESSION UTILITY ---
const compressImage = async (file) => {
  // Target: ~600-700KB (bytes mein)
  const MAX_SIZE = 700 * 1024; 
  
  // Agar file pehle se choti hai, toh waisi hi return kar do
  if (file.size <= MAX_SIZE) return file;

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Resize: Agar photo bohot badi hai (e.g. 4000px), toh chhota karo
        const MAX_WIDTH = 1920;
        if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Quality: 0.7 (70%) par compress karo
        // WebP format use kar rahe hain kyunki ye Transparent background support karta hai (PNG jaisa) aur size kam leta hai
        canvas.toBlob((blob) => {
            const newFile = new File([blob], file.name.replace(/\.[^/.]+$/, ".webp"), {
                type: 'image/webp',
                lastModified: Date.now(),
            });
            console.log(`Compressed: ${(file.size/1024).toFixed(2)}KB -> ${(newFile.size/1024).toFixed(2)}KB`);
            resolve(newFile);
        }, 'image/webp', 0.7);
      };
    };
  });
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [heroLoading, setHeroLoading] = useState(false);
  
  // States
  const [activeTab, setActiveTab] = useState('products');
  const [form, setForm] = useState({ name: '', price: '', category: 'Sneakers', description: '', images: [] });
  const [imageFiles, setImageFiles] = useState([]); // Multiple files
  const [editingId, setEditingId] = useState(null);

  // Hero State
  const [heroFile, setHeroFile] = useState(null);
  const [heroPrice, setHeroPrice] = useState('');
  const [currentHeroImage, setCurrentHeroImage] = useState('');

  // Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchHeroData();
  }, []);

  const fetchProducts = async () => {
    const querySnapshot = await getDocs(collection(db, "products"));
    const productsList = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
        ...data, 
        id: doc.id,
        images: data.images || (data.image ? [data.image] : [])
      };
    });
    setProducts(productsList);
  };

  const fetchHeroData = async () => {
    try {
      const docRef = doc(db, "site_settings", "hero");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setHeroPrice(data.price || '');
        setCurrentHeroImage(data.imageUrl || '');
      }
    } catch (error) { console.error("Error fetching hero", error); }
  };

  const handleLogout = async () => {
    navigate('/'); 
    await signOut(auth);
  };

  // --- Product Logic ---
  const handleEditClick = (product) => {
    setForm({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description,
      images: product.images || [product.image]
    });
    setEditingId(product.id);
    setImageFiles([]); 
    setActiveTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsSidebarOpen(false);
  };

  const handleCancelEdit = () => {
    setForm({ name: '', price: '', category: 'Sneakers', description: '', images: [] });
    setEditingId(null);
    setImageFiles([]);
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 3) {
      alert("You can only upload a maximum of 3 photos.");
      return;
    }
    setImageFiles(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let finalImages = form.images;

      if (imageFiles.length > 0) {
        // STEP 1: COMPRESS ALL SELECTED IMAGES
        const compressPromises = imageFiles.map(file => compressImage(file));
        const compressedFiles = await Promise.all(compressPromises);

        // STEP 2: UPLOAD COMPRESSED IMAGES
        const uploadPromises = compressedFiles.map(file => uploadToCloudinary(file));
        const newUrls = await Promise.all(uploadPromises);
        
        const validUrls = newUrls.filter(url => url !== null);
        
        if (validUrls.length > 0) {
          finalImages = validUrls;
        }
      }

      if (!finalImages || finalImages.length === 0) { 
        alert("Please upload at least one image!"); 
        setLoading(false); 
        return; 
      }

      const mainImage = finalImages[0];

      const productData = { 
        ...form, 
        image: mainImage,
        images: finalImages, 
        updatedAt: new Date() 
      };

      if (editingId) {
        await updateDoc(doc(db, "products", editingId), {
            name: form.name,
            price: form.price,
            category: form.category,
            description: form.description,
            image: mainImage,
            images: finalImages,
            updatedAt: new Date()
        });
        alert("Updated Successfully!");
      } else {
        await addDoc(collection(db, "products"), { 
            ...productData, 
            createdAt: new Date() 
        });
        alert("Added Successfully!");
      }
      handleCancelEdit();
      fetchProducts();
    } catch (error) { console.error(error); alert("Error saving"); }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this item?")) {
      await deleteDoc(doc(db, "products", id));
      fetchProducts();
    }
  };

  // --- Hero Logic ---
  const handleHeroUpdate = async () => {
    if (!heroFile && !heroPrice) return alert("Change image or price to update!");
    setHeroLoading(true);
    try {
      const updateData = { updatedAt: new Date() };
      
      // Hero Image ko bhi Compress karo
      if (heroFile) {
        const compressedHero = await compressImage(heroFile);
        const url = await uploadToCloudinary(compressedHero);
        if (url) { updateData.imageUrl = url; setCurrentHeroImage(url); }
      }
      
      if (heroPrice) updateData.price = heroPrice;
      await setDoc(doc(db, "site_settings", "hero"), updateData, { merge: true });
      alert("Hero Updated!");
      setHeroFile(null);
    } catch (error) { console.error(error); alert("Failed"); }
    setHeroLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F3F4F6]">
      
      {/* MOBILE OVERLAY */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-black text-white flex flex-col transition-transform duration-300 ease-in-out shadow-2xl
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:relative
      `}>
        <div className="p-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tighter">CK. ADMIN</h1>
            <p className="text-xs text-gray-500 mt-1">Culture Kicks Control</p>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => { setActiveTab('products'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'products' ? 'bg-white text-black font-bold shadow-lg' : 'text-gray-400 hover:bg-gray-900 hover:text-white'}`}
          >
            <ShoppingBag size={20} /> Products
          </button>
          <button 
            onClick={() => { setActiveTab('hero'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'hero' ? 'bg-white text-black font-bold shadow-lg' : 'text-gray-400 hover:bg-gray-900 hover:text-white'}`}
          >
            <LayoutTemplate size={20} /> Website Look
          </button>
        </nav>

        <div className="p-4">
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all font-medium">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 md:p-12 overflow-y-auto w-full h-screen">
        
        {/* MOBILE HEADER */}
        <div className="md:hidden flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h1 className="text-lg font-black text-gray-900 flex items-center gap-2">
            {activeTab === 'products' ? '📦 Products' : '🎨 Website Look'}
          </h1>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-black text-white rounded-lg shadow-md active:scale-95 transition-transform">
            <Menu size={24}/>
          </button>
        </div>

        {/* TAB: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20">
            
            <div className="lg:col-span-4 order-1 lg:order-2">
              <div className={`bg-white p-6 rounded-3xl shadow-xl sticky top-6 border ${editingId ? 'border-yellow-400 ring-4 ring-yellow-50' : 'border-gray-100'}`}>
                
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    {editingId ? <><Pencil size={20} className="text-yellow-500"/> Edit Product</> : <><Plus size={20} className="text-black"/> Add Product</>}
                  </h2>
                  {editingId && <button onClick={handleCancelEdit} className="text-gray-400 hover:text-red-500"><X size={20}/></button>}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 ml-1">NAME</label>
                    <input type="text" placeholder="Air Jordan 1" required className="w-full p-3 bg-gray-50 rounded-xl font-medium focus:bg-white focus:ring-2 ring-black outline-none transition-all" value={form.name} onChange={e => setForm({...form, name: e.target.value})}/>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 ml-1">PRICE</label>
                      <input type="text" placeholder="₹12,999" required className="w-full p-3 bg-gray-50 rounded-xl font-medium focus:bg-white focus:ring-2 ring-black outline-none transition-all" value={form.price} onChange={e => setForm({...form, price: e.target.value})}/>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 ml-1">CATEGORY</label>
                      <select className="w-full p-3 bg-gray-50 rounded-xl font-medium focus:bg-white focus:ring-2 ring-black outline-none transition-all appearance-none" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                        <option>Sneakers</option><option>Casual</option><option>Sports</option><option>Boots</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 ml-1">DESCRIPTION</label>
                    <textarea placeholder="Product details..." required rows="3" className="w-full p-3 bg-gray-50 rounded-xl font-medium focus:bg-white focus:ring-2 ring-black outline-none transition-all" value={form.description} onChange={e => setForm({...form, description: e.target.value})}/>
                  </div>

                  <div className="space-y-2">
                     <label className="text-xs font-bold text-gray-400 ml-1">PHOTOS (Max 3)</label>
                     <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 hover:border-black transition-all relative group">
                        <input 
                            type="file" 
                            accept="image/*" 
                            multiple 
                            onChange={handleImageSelect} 
                            className="absolute inset-0 opacity-0 cursor-pointer" 
                        />
                        <div className="flex flex-col items-center gap-2 text-gray-400 group-hover:text-black py-2">
                            <ImageIcon size={24}/>
                            <span className="text-xs font-bold">
                                {imageFiles.length > 0 
                                    ? `${imageFiles.length} photos selected` 
                                    : "Click to Select up to 3 Photos"}
                            </span>
                        </div>
                     </div>

                     <div className="flex gap-2 h-16">
                        {imageFiles.length > 0 ? (
                            Array.from(imageFiles).map((file, index) => (
                                <div key={index} className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                                    <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                                </div>
                            ))
                        ) : (
                            form.images && form.images.map((imgUrl, index) => (
                                <div key={index} className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200 relative group">
                                     <img src={imgUrl} alt="existing" className="w-full h-full object-cover" />
                                </div>
                            ))
                        )}
                     </div>
                  </div>

                  <button type="submit" disabled={loading} className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transform active:scale-95 transition-all flex justify-center gap-2 ${editingId ? 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-200' : 'bg-black hover:bg-gray-800 shadow-gray-400'}`}>
                    {loading ? <Loader className="animate-spin"/> : (editingId ? "Update Product" : "Add to Collection")}
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-8 order-2 lg:order-1 mt-8 lg:mt-0">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                Inventory <span className="bg-black text-white text-xs px-2 py-1 rounded-full">{products.length}</span>
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {products.map((product) => (
                  <div key={product.id} className="group bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 flex items-center gap-4 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-black transform -translate-x-full group-hover:translate-x-0 transition-transform"></div>
                    
                    <img 
                        src={product.images && product.images.length > 0 ? product.images[0] : product.image} 
                        alt={product.name} 
                        className="w-16 h-16 rounded-xl object-cover bg-gray-50" 
                    />
                    
                    <div className="flex-grow">
                      <h3 className="font-bold text-gray-900 leading-tight">{product.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">{product.price}</p>
                      <div className="flex gap-2 mt-2">
                         <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 bg-gray-50 px-2 py-1 rounded-md">{product.category}</span>
                         {product.images && product.images.length > 1 && (
                             <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-1 rounded-md">+{product.images.length} Photos</span>
                         )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button onClick={() => handleEditClick(product)} className="p-2 bg-gray-100 hover:bg-black hover:text-white rounded-full transition-colors"><Pencil size={16} /></button>
                      <button onClick={() => handleDelete(product.id)} className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-full transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
                {products.length === 0 && <div className="col-span-full text-center py-20 text-gray-400">No products found. Start adding!</div>}
              </div>
            </div>

          </div>
        )}

        {/* TAB: HERO EDITOR */}
        {activeTab === 'hero' && (
          <div className="max-w-4xl mx-auto pb-20">
            <h2 className="text-2xl md:text-3xl font-black mb-8">Homepage Visuals</h2>
            
            <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-xl border border-gray-100 flex flex-col md:flex-row gap-10 items-center">
              
              <div className="w-full md:w-1/2 bg-gray-100 rounded-3xl p-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10"></div>
                <p className="text-xs font-bold text-gray-400 mb-4 relative z-10">LIVE PREVIEW</p>
                <div className="relative z-10 flex flex-col items-center">
                  <img src={currentHeroImage || "https://via.placeholder.com/300"} alt="Hero" className="w-40 md:w-64 h-auto drop-shadow-2xl transform group-hover:-rotate-6 transition-transform duration-500" />
                  <div className="mt-6 bg-white px-4 py-2 rounded-lg shadow-lg">
                    <span className="text-xs font-bold text-gray-400">BEST SELLER</span>
                    <p className="text-lg font-black">{heroPrice || "₹0"}</p>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-1/2 space-y-6">
                <div>
                  <h3 className="text-xl font-bold mb-2">Update Hero Product</h3>
                  <p className="text-gray-500 text-sm">Change the featured shoe and price tag on the home page.</p>
                </div>

                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all relative">
                    <input type="file" accept="image/*" onChange={e => setHeroFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <ImageIcon size={20}/>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-gray-900 truncate">{heroFile ? heroFile.name : "Upload New Image"}</p>
                      <p className="text-xs text-gray-400">PNG Transparent</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-2xl border border-transparent focus-within:border-black focus-within:bg-white transition-all">
                    <label className="text-xs font-bold text-gray-400 block mb-1">DISPLAY PRICE</label>
                    <input type="text" placeholder="e.g. ₹18,999" className="w-full bg-transparent outline-none font-bold text-lg" value={heroPrice} onChange={e => setHeroPrice(e.target.value)}/>
                  </div>

                  <button onClick={handleHeroUpdate} disabled={heroLoading} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all active:scale-95 flex justify-center gap-2">
                     {heroLoading ? "Updating..." : "Save Changes"}
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;