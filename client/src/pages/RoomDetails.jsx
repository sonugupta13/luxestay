import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  Wifi, Tv, Wind, Coffee, BedDouble, Shield, Eye, GlassWater, 
  Sparkles, Bath, Award, Users, Check, Star, Calendar, 
  MessageSquare, ChevronLeft, ChevronRight, PenTool, Lock, LogIn, 
  CheckCircle, Gamepad2, Sofa, Waves, UserCheck, ArrowUpDown, 
  ChefHat, Music, User, AlertCircle
} from "lucide-react";

const getAmenityIcon = (name) => {
  const lowercaseName = name.toLowerCase();
  if (lowercaseName.includes("wi-fi") || lowercaseName.includes("wifi")) return <Wifi className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("tv") || lowercaseName.includes("television")) return <Tv className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("air cond") || lowercaseName.includes("ac")) return <Wind className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("coffee") || lowercaseName.includes("tea")) return <Coffee className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("bed")) return <BedDouble className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("safe")) return <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("view")) return <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("bar") || lowercaseName.includes("drink") || lowercaseName.includes("fridge")) return <GlassWater className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("jacuzzi") || lowercaseName.includes("tub") || lowercaseName.includes("spa")) return <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("bath") || lowercaseName.includes("shower") || lowercaseName.includes("toiletries")) return <Bath className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("pool")) return <Waves className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("butler") || lowercaseName.includes("service")) return <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("elevator")) return <ArrowUpDown className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("kitchen") || lowercaseName.includes("chef")) return <ChefHat className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("piano") || lowercaseName.includes("music")) return <Music className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("game")) return <Gamepad2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  if (lowercaseName.includes("sitting") || lowercaseName.includes("sofa") || lowercaseName.includes("lounge")) return <Sofa className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
  return <CheckCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
};

const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);

  // Booking details state
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewLoading, setReviewLoading] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/rooms/${id}`);
        setRoom(res.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to load room details");
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [id]);

  const handleBookingClick = (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to book a room");
      navigate("/login");
      return;
    }

    if (!checkInDate || !checkOutDate) {
      toast.error("Please select both check-in and check-out dates");
      return;
    }

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);

    if (end <= start) {
      toast.error("Check-out date must be after check-in date");
      return;
    }

    setShowConfirmModal(true);
  };

  const confirmAndBook = async () => {
    setBookingLoading(true);
    setShowConfirmModal(false);
    const toastId = toast.loading("Processing booking...");

    try {
      await axios.post(
        "/api/bookings",
        {
          room: room._id,
          checkInDate,
          checkOutDate,
          totalPrice
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );
      toast.success("Room booked successfully!", { id: toastId });
      navigate("/my-bookings");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create booking", { id: toastId });
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to write a review");
      return;
    }

    if (!comment.trim()) {
      toast.error("Review comment cannot be empty");
      return;
    }

    setReviewLoading(true);
    try {
      const res = await axios.post(
        `/api/rooms/${id}/reviews`,
        { rating, comment },
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );
      toast.success("Review submitted successfully");
      setRoom((prev) => ({
        ...prev,
        reviews: res.data.reviews
      }));
      setComment("");
      setRating(5);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    } finally {
      setReviewLoading(false);
    }
  };

  // Date diff calculation
  const getNights = () => {
    if (!checkInDate || !checkOutDate) return 0;
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diff = end - start;
    const nights = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights : 0;
  };

  const nights = getNights();
  const totalPrice = nights * (room?.price || 0);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-[400px] md:h-[500px] bg-slate-200 dark:bg-slate-800 rounded-3xl w-full"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-lg w-3/4"></div>
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/4"></div>
              <div className="space-y-3 pt-4">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
                ))}
              </div>
            </div>
            <div className="h-[400px] bg-slate-200 dark:bg-slate-800 rounded-3xl w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center min-h-[50vh] flex flex-col items-center justify-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Error Loading Room</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md">{error || "The room you are looking for does not exist."}</p>
        <Link to="/rooms" className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors">
          Back to Rooms
        </Link>
      </div>
    );
  }

  // Calculate average rating
  const averageRating = room.reviews && room.reviews.length > 0
    ? (room.reviews.reduce((acc, r) => acc + r.rating, 0) / room.reviews.length).toFixed(1)
    : "No reviews";

  // Check if user already reviewed
  const userHasReviewed = user && room.reviews && room.reviews.some((r) => r.user === user._id);

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Navigation Breadcrumbs */}
        <div className="text-sm text-slate-500 dark:text-slate-400 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/rooms" className="hover:text-blue-600 transition-colors">Rooms</Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[200px] md:max-w-none">{room.title}</span>
        </div>

        {/* Dynamic Image Gallery */}
        <div className="space-y-4 mb-10">
          <div className="relative h-[300px] md:h-[450px] lg:h-[550px] w-full rounded-3xl overflow-hidden shadow-lg bg-slate-200 dark:bg-slate-800">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={room.images[activeImage]}
                alt={`${room.title} - Full size`}
                className="w-full h-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              />
            </AnimatePresence>

            {/* Left & Right arrows for quick navigation */}
            {room.images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImage((prev) => (prev === 0 ? room.images.length - 1 : prev - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur text-slate-800 dark:text-white shadow-md hover:bg-white dark:hover:bg-slate-900 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActiveImage((prev) => (prev === room.images.length - 1 ? 0 : prev + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur text-slate-800 dark:text-white shadow-md hover:bg-white dark:hover:bg-slate-900 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Status Badges */}
            <div className="absolute top-6 left-6 flex flex-wrap gap-2.5">
              <span className="bg-white/95 dark:bg-slate-900/95 backdrop-blur px-4 py-2 rounded-full text-xs font-bold text-slate-900 dark:text-white shadow-md uppercase tracking-wider">
                {room.roomType}
              </span>
              <span className={`px-4 py-2 rounded-full text-xs font-bold text-white shadow-md ${room.availability ? "bg-emerald-500" : "bg-red-500"}`}>
                {room.availability ? "Available" : "Booked"}
              </span>
            </div>
          </div>

          {/* Thumbnails Row */}
          {room.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto py-2">
              {room.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`relative flex-shrink-0 w-24 h-16 md:w-32 md:h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                    activeImage === idx
                      ? "border-blue-600 dark:border-blue-400 scale-105 shadow-md"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          
          {/* Left Column: Room Details, Amenities, Reviews */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* Header info */}
            <div>
              <div className="flex flex-wrap items-center gap-4 mb-3">
                <div className="flex items-center gap-1 text-amber-500 font-semibold bg-amber-500/10 py-1 px-3 rounded-full text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <span>{averageRating}</span>
                  {room.reviews && room.reviews.length > 0 && (
                    <span className="text-slate-500 dark:text-slate-400">({room.reviews.length} reviews)</span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-sm">
                  <Users className="w-4 h-4" />
                  <span>Max {room.capacity} Guests</span>
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight mb-4">
                {room.title}
              </h1>
              <p className="text-slate-600 dark:text-slate-300 text-base md:text-lg leading-relaxed whitespace-pre-line">
                {room.description}
              </p>
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Amenities Section */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Room Amenities</h2>
              {room.amenities && room.amenities.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {room.amenities.map((amenity, index) => (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      key={index}
                      className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm"
                    >
                      <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex-shrink-0">
                        {getAmenityIcon(amenity)}
                      </div>
                      <span className="text-slate-700 dark:text-slate-300 font-medium text-sm md:text-base">
                        {amenity}
                      </span>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400 italic">No amenities specified for this room.</p>
              )}
            </div>

            <hr className="border-slate-200 dark:border-slate-800" />

            {/* Reviews Section */}
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-blue-500" />
                  Guest Reviews
                </h2>
                <div className="text-right">
                  <div className="text-2xl font-black text-slate-950 dark:text-white">{averageRating}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Average rating</div>
                </div>
              </div>

              {/* Review Input Box */}
              {user ? (
                userHasReviewed ? (
                  <div className="bg-slate-100 dark:bg-slate-800/40 p-5 rounded-2xl text-center text-slate-600 dark:text-slate-400 text-sm font-medium border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2">
                    <Check className="w-5 h-5 text-emerald-500" />
                    You have already written a review for this room.
                  </div>
                ) : (
                  <form onSubmit={handleReviewSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg flex items-center gap-2"><PenTool className="w-5 h-5 text-blue-500" /> Share your experience</h3>
                    
                    {/* Star selection */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Your Rating:</span>
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="p-1 text-amber-400 focus:outline-none hover:scale-115 transition-transform"
                          >
                            <Star
                              className={`w-6 h-6 ${
                                (hoverRating || rating) >= star ? "fill-amber-400" : "text-slate-300 dark:text-slate-600"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Text area */}
                    <div>
                      <textarea
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="What did you love about this room? Mention the location, view, beds, or service..."
                        className="w-full min-h-[100px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none transition-shadow text-sm"
                      />
                    </div>

                    <button
                      disabled={reviewLoading}
                      type="submit"
                      className="bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-blue-700 disabled:bg-blue-400 transition-colors text-sm shadow-sm"
                    >
                      {reviewLoading ? "Submitting..." : "Submit Review"}
                    </button>
                  </form>
                )
              ) : (
                <div className="bg-slate-100 dark:bg-slate-800/40 p-6 rounded-2xl text-center border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">You need to log in to write a review.</p>
                  <Link to="/login" className="inline-flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-850 dark:hover:bg-slate-100 transition-colors text-sm">
                    <LogIn className="w-4 h-4" /> Login Now
                  </Link>
                </div>
              )}

              {/* Review list */}
              {room.reviews && room.reviews.length > 0 ? (
                <div className="space-y-4">
                  {room.reviews.map((rev, index) => (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      key={rev._id || index}
                      className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex gap-4"
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold uppercase flex-shrink-0">
                        {rev.name ? rev.name[0] : <User className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm md:text-base">{rev.name}</h4>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating ? "fill-amber-400 text-amber-400" : "text-slate-200 dark:text-slate-700"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{rev.comment}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 dark:text-slate-500 font-medium">
                  No reviews yet. Be the first to share your thoughts!
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Booking Card */}
          <div className="lg:sticky lg:top-28">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl space-y-6">
              
              {/* Header: Price */}
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Pricing</p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-extrabold text-blue-600 dark:text-blue-400">${room.price}</span>
                  <span className="text-slate-500 dark:text-slate-400 font-normal">/ night</span>
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-700" />

              {/* Booking form */}
              <form onSubmit={handleBookingClick} className="space-y-4">
                
                {/* Check In Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-500" /> Check-in Date
                  </label>
                  <input
                    type="date"
                    required
                    min={today}
                    value={checkInDate}
                    onChange={(e) => {
                      setCheckInDate(e.target.value);
                      if (checkOutDate && e.target.value >= checkOutDate) {
                        setCheckOutDate(""); // Reset checkout date if it's invalid
                      }
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                {/* Check Out Date */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-500" /> Check-out Date
                  </label>
                  <input
                    type="date"
                    required
                    min={checkInDate || today}
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                {/* Guest selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-350 uppercase mb-2 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-blue-500" /> Guests
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  >
                    {[...Array(room.capacity).keys()].map((n) => (
                      <option key={n + 1} value={n + 1}>
                        {n + 1} {n === 0 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Breakdown */}
                {nights > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="pt-4 space-y-2 border-t border-slate-100 dark:border-slate-700 text-sm"
                  >
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>${room.price} x {nights} nights</span>
                      <span>${totalPrice}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Resort services tax</span>
                      <span className="text-emerald-500">Free</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white pt-2 border-t border-dashed border-slate-100 dark:border-slate-700 text-base">
                      <span>Total Price</span>
                      <span>${totalPrice}</span>
                    </div>
                  </motion.div>
                )}

                {/* Submit button */}
                <button
                  disabled={bookingLoading || !room.availability}
                  type="submit"
                  className={`w-full flex justify-center items-center gap-2 py-4 px-4 font-extrabold rounded-2xl text-white transition-all shadow-lg active:scale-[0.98] ${
                    room.availability
                      ? "bg-blue-600 hover:bg-blue-700 shadow-blue-500/20 hover:shadow-blue-500/35"
                      : "bg-red-500/20 text-red-400 cursor-not-allowed border border-red-500/35"
                  }`}
                >
                  {room.availability ? (
                    user ? (
                      bookingLoading ? "Processing Booking..." : "Book Luxury Stay"
                    ) : (
                      <>
                        <Lock className="w-4 h-4" /> Login to Book
                      </>
                    )
                  ) : (
                    "Fully Booked"
                  )}
                </button>
              </form>

              {/* Extra info policies */}
              <div className="text-center text-xs text-slate-500 dark:text-slate-400 space-y-2 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p>✓ <strong>Free cancellation</strong> up to 24 hours prior</p>
                <p>✓ No prepayment needed - pay at resort</p>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* Booking Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-slate-100 dark:border-slate-700 relative overflow-hidden"
            >
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
                Confirm Your Booking
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Please review your reservation details below before finalizing.
              </p>

              <div className="space-y-4 mb-6">
                {/* Room Detail */}
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-105 dark:border-slate-800">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
                    {room.roomType}
                  </span>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-lg">
                    {room.title}
                  </h4>
                </div>

                {/* Date Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Check-in</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {new Date(checkInDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">Check-out</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {new Date(checkOutDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                </div>

                {/* Booking stats */}
                <div className="flex justify-between items-center text-sm font-medium text-slate-600 dark:text-slate-400 px-2">
                  <span>Duration:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{nights} {nights === 1 ? "night" : "nights"}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium text-slate-600 dark:text-slate-400 px-2">
                  <span>Guests:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{guests} {guests === 1 ? "guest" : "guests"}</span>
                </div>

                <hr className="border-slate-100 dark:border-slate-700" />

                {/* Total Price */}
                <div className="flex justify-between items-center px-2">
                  <span className="text-base font-bold text-slate-900 dark:text-white">Total Amount:</span>
                  <span className="text-2xl font-black text-blue-600 dark:text-blue-400">${totalPrice}</span>
                </div>
              </div>

              {/* Terms and Actions */}
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-normal text-center">
                By clicking "Confirm & Book", you agree to our 24h free cancellation policy.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors text-sm"
                >
                  Edit Dates
                </button>
                <button
                  type="button"
                  onClick={confirmAndBook}
                  className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors text-sm shadow-md shadow-blue-500/10"
                >
                  Confirm & Book
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RoomDetails;
