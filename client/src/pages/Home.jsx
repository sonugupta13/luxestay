import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  FaSearch, 
  FaMapMarkerAlt, 
  FaCalendarAlt, 
  FaUserFriends, 
  FaStar,
  FaWifi,
  FaSwimmingPool,
  FaSpa,
  FaUtensils,
  FaQuoteLeft
} from "react-icons/fa";

const Home = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [guests, setGuests] = useState("2");
  const [featuredHotels, setFeaturedHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleSearch = () => {
    const queryParams = new URLSearchParams();
    if (destination) queryParams.append("title", destination);
    // Redirect user to the /rooms list with filter param
    navigate(`/rooms?${queryParams.toString()}`);
  };

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const res = await axios.get("/api/hotels?limit=3");
        setFeaturedHotels(res.data);
      } catch (err) {
        const errorMsg = err.response?.data?.message || err.message;
        console.error("Failed to fetch hotels:", err);
        toast.error(`Error loading hotels: ${errorMsg}`);
      } finally {
        setLoading(false);
      }
    };
    fetchHotels();
  }, []);

  const fadeIn = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-900 overflow-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2500&q=80" 
            alt="Luxury Hotel" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-[2px]"></div>
        </div>
        
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tight mb-6 drop-shadow-lg font-sans">
              Redefining <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent italic font-serif">Luxury</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-200 max-w-3xl mx-auto font-light drop-shadow-md">
              Discover extraordinary stays, exclusive experiences, and unparalleled comfort across the globe.
            </p>
          </motion.div>

          {/* SEARCH BAR */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="w-full max-w-5xl glass-card p-3 md:p-4 rounded-3xl shadow-2xl flex flex-col lg:flex-row gap-3 border border-white/20 dark:border-slate-800/30"
          >
            <div className="flex-1 h-16 flex items-center gap-4 px-5 bg-white/40 dark:bg-slate-900/40 rounded-2xl hover:bg-white/80 dark:hover:bg-slate-900/80 transition-colors group cursor-text border border-white/10 dark:border-slate-800/25">
              <FaMapMarkerAlt className="text-blue-600 dark:text-blue-400 text-xl group-hover:scale-110 transition-transform" />
              <input 
                type="text" 
                placeholder="Where are you going?" 
                className="bg-transparent border-none outline-none w-full font-medium text-slate-800 dark:text-white placeholder-slate-500 text-lg leading-normal"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
            
            <div className="flex-1 h-16 flex items-center gap-4 px-5 bg-white/40 dark:bg-slate-900/40 rounded-2xl hover:bg-white/80 dark:hover:bg-slate-900/80 transition-colors group border border-white/10 dark:border-slate-800/25">
              <FaCalendarAlt className="text-blue-600 dark:text-blue-400 text-xl group-hover:scale-110 transition-transform" />
              <input 
                type="text"
                placeholder="Check-in Date" 
                onFocus={(e) => (e.target.type = "date")}
                onBlur={(e) => !e.target.value && (e.target.type = "text")}
                className="bg-transparent border-none outline-none w-full font-medium text-slate-800 dark:text-white placeholder-slate-500 text-lg leading-normal cursor-pointer"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
              />
            </div>
            
            <div className="flex-1 h-16 flex items-center gap-4 px-5 bg-white/40 dark:bg-slate-900/40 rounded-2xl hover:bg-white/80 dark:hover:bg-slate-900/80 transition-colors group border border-white/10 dark:border-slate-800/25">
              <FaUserFriends className="text-blue-600 dark:text-blue-400 text-xl group-hover:scale-110 transition-transform" />
              <select 
                className="bg-transparent border-none outline-none w-full font-medium text-slate-800 dark:text-white placeholder-slate-500 text-lg leading-normal cursor-pointer"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              >
                <option value="1" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">1 Guest</option>
                <option value="2" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">2 Guests</option>
                <option value="3" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">3 Guests</option>
                <option value="4" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">4 Guests</option>
                <option value="5+" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white">5+ Guests</option>
              </select>
            </div>
            
            <button 
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 h-16 rounded-2xl font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-600/30 flex items-center justify-center gap-3 lg:w-auto w-full"
            >
              <FaSearch /> Search
            </button>
          </motion.div>
        </div>
      </section>

      {/* 2. SERVICES SECTION */}
      <section className="py-24 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
            variants={fadeIn}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">Premium Amenities</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">We offer top-tier facilities to ensure your stay is comfortable, relaxing, and unforgettable.</p>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              { icon: <FaWifi />, title: "High-Speed WiFi", desc: "Stay connected everywhere." },
              { icon: <FaSwimmingPool />, title: "Infinity Pools", desc: "Relax with a breathtaking view." },
              { icon: <FaSpa />, title: "Luxury Spa", desc: "Rejuvenate your mind and body." },
              { icon: <FaUtensils />, title: "Fine Dining", desc: "World-class culinary experiences." }
            ].map((service, index) => (
              <motion.div 
                key={index} variants={fadeIn}
                className="group p-8 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-2 text-center"
              >
                <div className="w-20 h-20 mx-auto bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center text-4xl mb-6 group-hover:scale-110 transition-transform">
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{service.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{service.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 3. FEATURED HOTELS SECTION */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }}
            variants={fadeIn}
            className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6"
          >
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">Popular Destinations</h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">Handpicked luxury stays highly rated by our guests.</p>
            </div>
            <Link to="/rooms" className="text-blue-600 dark:text-blue-400 font-bold hover:underline underline-offset-4 decoration-2">
              View All Properties &rarr;
            </Link>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-950 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800 p-4 space-y-4 animate-pulse">
                  <div className="h-60 bg-slate-200 dark:bg-slate-850 rounded-2xl w-full"></div>
                  <div className="space-y-3 px-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-850 rounded w-1/3"></div>
                    <div className="h-6 bg-slate-200 dark:bg-slate-850 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-200 dark:bg-slate-850 rounded w-full"></div>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-850 px-2">
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-200 dark:bg-slate-850 rounded w-12"></div>
                      <div className="h-6 bg-slate-200 dark:bg-slate-850 rounded w-20"></div>
                    </div>
                    <div className="h-10 bg-slate-200 dark:bg-slate-850 rounded-xl w-24"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <motion.div 
              initial="hidden" whileInView="visible" viewport={{ once: true }}
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {featuredHotels.map((hotel) => (
                <motion.div 
                  key={hotel._id} variants={fadeIn}
                  className="bg-white dark:bg-slate-950 rounded-3xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800 group hover:shadow-2xl transition-all duration-500"
                >
                  <div className="relative h-72 overflow-hidden">
                    <img 
                      src={hotel.photos[0] || "https://images.unsplash.com/photo-1566073771259-6a8506099945"} 
                      alt={hotel.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="absolute top-5 right-5 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-3 py-1.5 rounded-full text-sm font-bold flex items-center gap-1.5 shadow-lg text-slate-900 dark:text-white">
                      <FaStar className="text-amber-500" />
                      {hotel.rating}
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="text-sm font-bold tracking-widest uppercase text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-2">
                      <FaMapMarkerAlt /> {hotel.city}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 line-clamp-1">{hotel.name}</h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-8 line-clamp-2">{hotel.desc || hotel.title}</p>
                    
                    <div className="flex justify-between items-center pt-6 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Starting from</p>
                        <p className="text-3xl font-extrabold text-slate-900 dark:text-white">
                          ${hotel.cheapestPrice}
                          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/night</span>
                        </p>
                      </div>
                      <Link to={`/room/${hotel._id}`} className="bg-slate-900 dark:bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg">
                        Book
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* 4. TESTIMONIALS SECTION */}
      <section className="py-24 bg-white dark:bg-slate-950 overflow-hidden relative">
        <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">Guest Experiences</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400">See what our clients say about their luxury stays.</p>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {[
              { name: "Sarah Jenkins", role: "Frequent Traveler", text: "LuxeStay made booking my honeymoon absolutely effortless. The resort in Maldives was exactly as pictured - perfection." },
              { name: "Michael Chen", role: "Business Executive", text: "I rely on LuxeStay for all my corporate travel. The UI is gorgeous, the process is fast, and the hotels are always top tier." },
              { name: "Emma Thompson", role: "Travel Blogger", text: "The attention to detail and curated list of properties sets LuxeStay apart from any other booking platform out there." }
            ].map((review, i) => (
              <motion.div key={i} variants={fadeIn} className="bg-slate-50 dark:bg-slate-900 p-8 rounded-3xl relative border border-slate-100 dark:border-slate-800">
                <FaQuoteLeft className="text-4xl text-blue-200 dark:text-blue-900/40 absolute top-6 right-8" />
                <div className="flex text-amber-400 mb-6 gap-1">
                  <FaStar/><FaStar/><FaStar/><FaStar/><FaStar/>
                </div>
                <p className="text-lg text-slate-700 dark:text-slate-300 italic mb-8 relative z-10">"{review.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{review.name}</h4>
                    <span className="text-sm text-slate-500 dark:text-slate-400">{review.role}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 5. NEWSLETTER SECTION */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}
            className="bg-blue-600 dark:bg-blue-900 rounded-[3rem] overflow-hidden relative shadow-2xl"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="p-12 md:p-20 text-center relative z-10">
              <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">Get Exclusive Offers</h2>
              <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-10">Subscribe to our newsletter and receive secret deals, travel guides, and luxury inspiration straight to your inbox.</p>
              
              <form className="max-w-2xl mx-auto flex flex-col md:flex-row gap-4" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  required
                  className="flex-1 bg-white/10 border border-white/20 text-white placeholder-blue-200 px-6 py-4 rounded-2xl outline-none focus:bg-white/20 focus:border-white transition-all text-lg"
                />
                <button type="submit" className="bg-white text-blue-600 hover:bg-slate-100 px-10 py-4 rounded-2xl font-bold text-lg transition-colors shadow-lg">
                  Subscribe Now
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
};

export default Home;
