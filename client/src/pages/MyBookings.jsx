import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaCalendarAlt, FaBed, FaUsers, FaArrowRight } from "react-icons/fa";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import toast from "react-hot-toast";
import { AlertCircle, Calendar, Trash2 } from "lucide-react";

const MyBookings = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const res = await axios.get("/api/bookings/mybookings", {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        });
        setBookings(res.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to load bookings");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    const toastId = toast.loading("Processing cancellation...");
    try {
      await axios.put(
        `/api/bookings/${bookingId}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );
      toast.success("Booking cancelled successfully", { id: toastId });
      
      // Update local state dynamically
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: "cancelled" } : b))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel booking", { id: toastId });
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[60vh]">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">My Bookings</h1>
        <div className="space-y-6">
          {[1, 2].map((item) => (
            <div key={item} className="bg-white dark:bg-slate-800 rounded-3xl h-44 animate-pulse border border-slate-200 dark:border-slate-700"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[60vh] flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Failed to Load Bookings</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-6">{error}</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[60vh]"
    >
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">My Bookings</h1>
      
      {bookings.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl text-center border border-slate-200 dark:border-slate-700 max-w-xl mx-auto">
          <div className="text-slate-400 mb-4 flex justify-center"><Calendar size={48} className="text-blue-500" /></div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No bookings found</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">You haven't booked any rooms yet. Explore our luxury rooms and book your first stay today!</p>
          <Link to="/rooms" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all hover:gap-3">
            Browse Rooms <FaArrowRight />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const room = booking.room;
            if (!room) return null; // In case the room was deleted

            const isConfirmed = booking.status === 'confirmed';

            return (
              <motion.div 
                key={booking._id} 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-slate-800 rounded-3xl p-6 flex flex-col md:flex-row gap-6 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Room Image */}
                <div className="w-full md:w-56 h-36 bg-slate-200 dark:bg-slate-700 rounded-2xl overflow-hidden flex-shrink-0">
                  {room.images && room.images.length > 0 ? (
                    <img 
                      src={room.images[0]} 
                      alt={room.title} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-500 font-bold">No Image</div>
                  )}
                </div>

                {/* Booking details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide">
                        {room.roomType}
                      </span>
                      
                      <div className="flex items-center gap-3">
                        {isConfirmed && (
                          <button
                            onClick={() => handleCancelBooking(booking._id)}
                            className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 px-3 py-1 rounded-xl text-xs font-bold transition-all active:scale-95 border border-red-100 dark:border-red-900/30 cursor-pointer"
                            title="Cancel Booking"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Cancel
                          </button>
                        )}
                        <span className={`py-1 px-3 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                          isConfirmed
                            ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
                            : "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2">{room.title}</h2>
                    <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400 text-xs md:text-sm mb-4">
                      <span className="flex items-center gap-1.5"><FaUsers /> {room.capacity} Guests</span>
                      <span className="flex items-center gap-1.5"><FaBed /> {room.roomType === 'Standard' ? '1 Bed' : '2 Beds'}</span>
                    </div>
                  </div>

                  {/* Date and pricing summary */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 text-xs md:text-sm">
                    <div className="flex flex-wrap gap-4 md:gap-6 text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-blue-600 dark:text-blue-400" />
                        <span><strong>Check-in:</strong> {new Date(booking.checkInDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-blue-600 dark:text-blue-400" />
                        <span><strong>Check-out:</strong> {new Date(booking.checkOutDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
                      </div>
                    </div>
                    <div className="text-slate-900 dark:text-white font-extrabold text-base md:text-lg">
                      Total: ${booking.totalPrice}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default MyBookings;
