import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { FaSearch, FaFilter, FaUsers, FaBed } from "react-icons/fa";
import axios from "axios";
import toast from "react-hot-toast";

const Rooms = () => {
  const [searchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters State
  const [titleFilter, setTitleFilter] = useState(searchParams.get("title") || "");
  const [typeFilter, setTypeFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState(2000);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (titleFilter) queryParams.append("title", titleFilter);
      if (typeFilter) queryParams.append("roomType", typeFilter);
      if (priceFilter) queryParams.append("maxPrice", priceFilter);

      const res = await axios.get(`/api/rooms?${queryParams.toString()}`);
      setRooms(res.data);
      setError(null);
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      setError(errorMsg);
      toast.error(`Error loading rooms: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const titleParam = searchParams.get("title") || "";
    setTitleFilter(titleParam);
  }, [searchParams]);

  useEffect(() => {
    fetchRooms();
  }, [titleFilter, typeFilter, priceFilter]); // Trigger automatically on filter changes

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRooms();
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pt-10 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">Discover Our Rooms</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl">Find the perfect accommodation that suits your style, budget, and needs.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Filters */}
          <div className="w-full lg:w-1/4">
            <div className="glass-card p-6 rounded-3xl shadow-lg border border-slate-250/60 dark:border-slate-800/40 lg:sticky lg:top-28">
              <div className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white mb-6">
                <FaFilter className="text-blue-600 dark:text-blue-400" /> Filters
              </div>

              <form onSubmit={handleSearchSubmit} className="space-y-6">
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Search by Name</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="e.g. Ocean View Suite" 
                      value={titleFilter}
                      onChange={(e) => setTitleFilter(e.target.value)}
                      className="w-full bg-white/40 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-700/60 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                    <button type="submit" className="absolute right-3 top-3.5 text-slate-400 hover:text-blue-600 transition-colors">
                      <FaSearch />
                    </button>
                  </div>
                </div>

                {/* Room Type */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Room Type</label>
                  <select 
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full bg-white/40 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-700/60 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Suite">Suite</option>
                    <option value="Penthouse">Penthouse</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Max Price</label>
                    <span className="text-blue-600 dark:text-blue-400 font-bold">${priceFilter}</span>
                  </div>
                  <input 
                    type="range" 
                    min="50" 
                    max="2000" 
                    step="50"
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value)}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-2">
                    <span>$50</span>
                    <span>$2000+</span>
                  </div>
                </div>

              </form>
            </div>
          </div>

          {/* Rooms Grid */}
          <div className="w-full lg:w-3/4">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-slate-200 dark:border-slate-700 animate-pulse space-y-4 shadow-sm">
                    <div className="h-52 bg-slate-200 dark:bg-slate-700 rounded-2xl w-full"></div>
                    <div className="space-y-3 px-2">
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
                      <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-700 px-2">
                      <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-16"></div>
                      <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-xl w-20"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-6 rounded-2xl text-center">
                Error loading rooms: {error}
              </div>
            ) : rooms.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl text-center border border-slate-200 dark:border-slate-700">
                <div className="text-slate-400 mb-4 flex justify-center"><FaSearch size={48} /></div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No rooms found</h3>
                <p className="text-slate-500 dark:text-slate-400">Try adjusting your filters to find what you're looking for.</p>
                <button onClick={() => {setTitleFilter(""); setTypeFilter(""); setPriceFilter(2000);}} className="mt-6 text-blue-600 font-medium hover:underline">Clear all filters</button>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {rooms.map((room) => (
                  <motion.div 
                    key={room._id} 
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow border border-slate-200 dark:border-slate-700 group flex flex-col"
                  >
                    <div className="relative h-56 overflow-hidden bg-slate-200 dark:bg-slate-700">
                      {room.images && room.images.length > 0 ? (
                        <img 
                          src={room.images[0]} 
                          alt={room.title} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">No Image</div>
                      )}
                      
                      <div className="absolute top-4 left-4">
                        <span className="bg-white/95 dark:bg-slate-900/95 backdrop-blur px-3 py-1.5 rounded-full text-xs font-bold text-slate-900 dark:text-white shadow-sm uppercase tracking-wider">
                          {room.roomType}
                        </span>
                      </div>

                      <div className="absolute top-4 right-4">
                        {room.availability ? (
                          <span className="bg-emerald-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">Available</span>
                        ) : (
                          <span className="bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">Booked</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400 text-sm mb-3">
                        <span className="flex items-center gap-1.5"><FaUsers /> {room.capacity} Guests</span>
                        <span className="flex items-center gap-1.5"><FaBed /> 1 Bed</span>
                      </div>
                      
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">{room.title}</h3>
                      <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 line-clamp-2">{room.description}</p>
                      
                      <div className="flex justify-between items-center mt-auto pt-4 border-t border-slate-100 dark:border-slate-700">
                        <div>
                          <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">${room.price}<span className="text-sm font-normal text-slate-500 dark:text-slate-400">/night</span></p>
                        </div>
                        <Link to={`/room/${room._id}`} className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors">
                          Details
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rooms;
