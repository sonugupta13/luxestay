import { useState, useEffect, useContext, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch, FaShoppingBag, FaPlus, FaMinus, FaUtensils, FaTimes, FaMapMarkerAlt, FaUserCheck, FaLeaf } from "react-icons/fa";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
const FoodCardImage = ({ image, name, isVeg }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="w-28 h-28 md:w-32 md:h-32 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-700 flex-shrink-0 relative">
      {image && !imgError ? (
        <img 
          src={image} 
          alt={name} 
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100 dark:bg-slate-700">
          <FaUtensils size={24} />
        </div>
      )}
      {/* Veg Badge */}
      <div className="absolute top-2 left-2 bg-white/90 dark:bg-slate-900/90 p-1.5 rounded-lg shadow-sm">
        <div className={`w-3 h-3 border-2 flex items-center justify-center rounded-[2px] ${isVeg ? "border-emerald-600" : "border-red-600"}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${isVeg ? "bg-emerald-600" : "bg-red-600"}`} />
        </div>
      </div>
    </div>
  );
};

const Dining = () => {
  const { user } = useContext(AuthContext);
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  // Cart State
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [roomNumber, setRoomNumber] = useState("");
  const [activeBookings, setActiveBookings] = useState([]);
  const [placingOrder, setPlacingOrder] = useState(false);

  const categories = ["All", "Starters", "Mains", "Desserts", "Beverages"];

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await axios.get("/api/food");
        setFoodItems(res.data);
      } catch (err) {
        toast.error("Failed to load restaurant menu");
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      try {
        const res = await axios.get("/api/bookings/mybookings", {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const active = res.data.filter(b => b.status === "confirmed");
        setActiveBookings(active);
        if (active.length > 0) {
          // Default to the first active room's title
          setRoomNumber(active[0].room.title);
        }
      } catch (err) {
        console.error("Failed to load bookings:", err);
      }
    };
    fetchBookings();
  }, [user]);

  // Filtered foods using useMemo to avoid lagging/unnecessary computations
  const filteredFoods = useMemo(() => {
    return foodItems.filter(item => {
      const matchesCategory = activeCategory === "All" || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVeg = !vegOnly || item.isVeg;
      return matchesCategory && matchesSearch && matchesVeg;
    });
  }, [foodItems, activeCategory, searchQuery, vegOnly]);

  // Add Item to Cart
  const handleAddToCart = (item) => {
    setCart(prevCart => {
      const existing = prevCart.find(cartItem => cartItem.food === item._id);
      if (existing) {
        return prevCart.map(cartItem => 
          cartItem.food === item._id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      }
      return [...prevCart, { food: item._id, name: item.name, price: item.price, quantity: 1, isVeg: item.isVeg }];
    });
    toast.success(`${item.name} added to cart`, { duration: 1000 });
  };

  // Adjust Quantity
  const handleUpdateQuantity = (foodId, delta) => {
    setCart(prevCart => {
      return prevCart.map(cartItem => {
        if (cartItem.food === foodId) {
          const newQty = cartItem.quantity + delta;
          return newQty > 0 ? { ...cartItem, quantity: newQty } : null;
        }
        return cartItem;
      }).filter(Boolean);
    });
  };

  // Calculate Subtotal
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  // Place Food Order
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to place a room service order");
      return;
    }
    if (!roomNumber.trim()) {
      toast.error("Please select or enter your room number");
      return;
    }
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setPlacingOrder(true);
    const toastId = toast.loading("Placing your order...");

    try {
      await axios.post("/api/food/orders", {
        roomNumber,
        items: cart.map(item => ({
          food: item.food,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        totalPrice: cartSubtotal
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      toast.success("Order placed successfully! Delivery to room " + roomNumber, { id: toastId });
      setCart([]);
      setCartOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order", { id: toastId });
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pb-20">
      
      {/* Hero Header */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1500&q=80" 
            alt="Fine Dining" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[1px]"></div>
        </div>
        
        <div className="relative z-10 text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="bg-blue-600/30 text-blue-400 border border-blue-500/30 text-xs px-4 py-1.5 rounded-full font-bold uppercase tracking-widest mb-4 inline-block">
              In-Room Dining
            </span>
            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4 font-sans">
              Culinary Delights
            </h1>
            <p className="text-lg text-slate-200 max-w-2xl mx-auto font-light">
              Experience gourmet dishes prepared by world-class chefs, delivered directly to your room.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Menu & Filters Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Filters */}
          <div className="w-full lg:w-1/4">
            <div className="glass-card p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/40 shadow-lg sticky top-28 space-y-6">
              
              {/* Search Bar */}
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">Search Menu</h3>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Search dishes..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-3 text-slate-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                  <FaSearch className="absolute left-3.5 top-4 text-slate-400" />
                </div>
              </div>

              {/* Veg Toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-100/30 dark:bg-slate-900/30 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <FaLeaf className="text-emerald-500" /> Vegetarian Only
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={vegOnly} 
                    onChange={() => setVegOnly(!vegOnly)} 
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-emerald-500 rounded-full"></div>
                </label>
              </div>

            </div>
          </div>

          {/* Food Items Section */}
          <div className="w-full lg:w-3/4 space-y-8">
            
            {/* Category Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
                    activeCategory === cat
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-slate-200 dark:border-slate-700 animate-pulse space-y-4 shadow-sm h-48 flex gap-4">
                    <div className="w-32 h-full bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
                    <div className="flex-grow space-y-3 pt-2">
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
                      <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredFoods.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl text-center border border-slate-200 dark:border-slate-700">
                <div className="text-slate-400 mb-4 flex justify-center"><FaUtensils size={48} /></div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No dishes found</h3>
                <p className="text-slate-500 dark:text-slate-400">Try searching for something else or clearing filters.</p>
              </div>
            ) : (
              <motion.div 
                layout 
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {filteredFoods.map(item => {
                  const cartItem = cart.find(c => c.food === item._id);
                  return (
                    <motion.div 
                      key={item._id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white dark:bg-slate-800 rounded-3xl p-4 shadow-sm hover:shadow-lg transition-all border border-slate-100 dark:border-slate-700 flex gap-4 group relative"
                    >
                      {/* Image */}
                      <FoodCardImage image={item.image} name={item.name} isVeg={item.isVeg} />

                      {/* Content */}
                      <div className="flex flex-col justify-between flex-grow">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="font-bold text-slate-900 dark:text-white text-lg group-hover:text-blue-600 transition-colors">{item.name}</h3>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{item.description}</p>
                        </div>
                        
                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-50 dark:border-slate-700/60">
                          <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">${item.price}</span>
                          
                          {cartItem ? (
                            <div className="flex items-center gap-3.5 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-xl border border-blue-200/50 dark:border-blue-900/30">
                              <button 
                                onClick={() => handleUpdateQuantity(item._id, -1)}
                                className="text-blue-600 dark:text-blue-400 hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                              >
                                <FaMinus size={11} />
                              </button>
                              <span className="font-bold text-sm text-blue-900 dark:text-blue-100">{cartItem.quantity}</span>
                              <button 
                                onClick={() => handleUpdateQuantity(item._id, 1)}
                                className="text-blue-600 dark:text-blue-400 hover:scale-110 active:scale-90 transition-transform cursor-pointer"
                              >
                                <FaPlus size={11} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleAddToCart(item)}
                              className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center"
                            >
                              <FaPlus size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}

          </div>
        </div>
      </div>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <motion.button
          initial={{ scale: 0, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          className="fixed bottom-6 right-6 z-40 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 active:scale-95 hover:scale-105 transition-all cursor-pointer border border-blue-400/20"
          onClick={() => setCartOpen(true)}
        >
          <div className="relative">
            <FaShoppingBag size={20} />
            <span className="absolute -top-2.5 -right-3 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] border border-white font-black">
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </div>
          <span>View Cart (${cartSubtotal})</span>
        </motion.button>
      )}

      {/* Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]" 
            />

            {/* Slide Sheet */}
            <div className="absolute inset-y-0 right-0 max-w-full flex">
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="w-screen max-w-md bg-white dark:bg-slate-800 shadow-2xl border-l border-slate-100 dark:border-slate-700 flex flex-col"
              >
                
                {/* Header */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
                    <FaShoppingBag className="text-blue-500" /> Room Service Cart
                  </h2>
                  <button 
                    onClick={() => setCartOpen(false)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    <FaTimes size={18} />
                  </button>
                </div>

                {/* Cart Items list */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {cart.map(item => (
                    <div key={item.food} className="flex justify-between items-center py-3 border-b border-slate-50 dark:border-slate-700/60">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2.5 h-2.5 border flex items-center justify-center rounded-[1px] ${item.isVeg ? "border-emerald-600" : "border-red-600"}`}>
                            <div className={`w-1 h-1 rounded-full ${item.isVeg ? "bg-emerald-600" : "bg-red-600"}`} />
                          </div>
                          <span className="font-bold text-slate-800 dark:text-slate-200 text-sm leading-none">{item.name}</span>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 inline-block font-medium">${item.price} each</span>
                      </div>
                      
                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                        <button 
                          onClick={() => handleUpdateQuantity(item.food, -1)}
                          className="text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <FaMinus size={9} />
                        </button>
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{item.quantity}</span>
                        <button 
                          onClick={() => handleUpdateQuantity(item.food, 1)}
                          className="text-slate-500 hover:text-blue-500 transition-colors cursor-pointer"
                        >
                          <FaPlus size={9} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer and Checkout Details */}
                <div className="p-6 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/10 space-y-6">
                  
                  {/* Delivery Room Selector */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Delivery Location (Room Number)
                    </label>
                    {user ? (
                      activeBookings.length > 0 ? (
                        <div className="relative">
                          <select
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold appearance-none"
                          >
                            {activeBookings.map(b => (
                              <option key={b._id} value={b.room.title}>
                                Room: {b.room.title} (Stay Active)
                              </option>
                            ))}
                          </select>
                          <div className="absolute right-4 top-4 pointer-events-none text-slate-400">
                            <FaMapMarkerAlt />
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="relative">
                            <input 
                              type="text" 
                              placeholder="e.g. Room 302"
                              value={roomNumber}
                              onChange={(e) => setRoomNumber(e.target.value)}
                              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-3 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                            />
                            <FaMapMarkerAlt className="absolute left-3.5 top-4 text-slate-400" />
                          </div>
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            ⚠️ You don't have active bookings. Please enter room number manually if you check-in walk-in.
                          </span>
                        </div>
                      )
                    ) : (
                      <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-xl border border-slate-200/40 dark:border-slate-800/40 text-center space-y-2">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Please log in to submit room service orders.</p>
                        <Link 
                          to="/login" 
                          onClick={() => setCartOpen(false)}
                          className="inline-block bg-blue-600 text-white font-bold text-xs px-4 py-2 rounded-lg"
                        >
                          Login Now
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Summary */}
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400 font-medium">
                      <span>Subtotal</span>
                      <span>${cartSubtotal}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400 font-medium">
                      <span>Delivery Charge</span>
                      <span className="text-emerald-500 font-bold">FREE (Complimentary)</span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-700">
                      <span className="font-black text-slate-800 dark:text-slate-100">Total Price</span>
                      <span className="font-black text-2xl text-blue-600 dark:text-blue-400">${cartSubtotal}</span>
                    </div>
                  </div>

                  {/* Order Button */}
                  {user && (
                    <button
                      onClick={handlePlaceOrder}
                      disabled={placingOrder || cart.length === 0}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/10 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {placingOrder ? "Placing Order..." : "Confirm & Send to Room"}
                    </button>
                  )}
                </div>

              </motion.div>
            </div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Dining;
