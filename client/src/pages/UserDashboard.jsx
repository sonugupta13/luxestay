import { useState, useEffect, useContext } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  LayoutDashboard, Calendar, User, Settings, LogOut, DollarSign, 
  CheckCircle, XCircle, Lock, Shield, Menu, X, ChevronRight, 
  Trash2, Mail, Info, RefreshCw, Hotel, Clock, Utensils
} from "lucide-react";

const UserDashboard = () => {
  const { user, dispatch } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [foodOrders, setFoodOrders] = useState([]);
  const [foodOrdersLoading, setFoodOrdersLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Edit profile form state
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updateLoading, setUpdateLoading] = useState(false);

  // Filter bookings state
  const [bookingFilter, setBookingFilter] = useState("all");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchBookings();
    fetchFoodOrders();
  }, [user]);

  const fetchBookings = async () => {
    try {
      setBookingsLoading(true);
      const res = await axios.get("/api/bookings/mybookings", {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });
      setBookings(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load bookings");
    } finally {
      setBookingsLoading(false);
    }
  };

  const fetchFoodOrders = async () => {
    try {
      setFoodOrdersLoading(true);
      const res = await axios.get("/api/food/orders/me", {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });
      setFoodOrders(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load food orders");
    } finally {
      setFoodOrdersLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setUpdateLoading(true);
    const toastId = toast.loading("Updating profile...");

    try {
      const res = await axios.put(
        "/api/auth/profile",
        { name, email, password },
        {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        }
      );
      dispatch({ type: "LOGIN_SUCCESS", payload: res.data });
      toast.success("Profile updated successfully", { id: toastId });
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile", { id: toastId });
    } finally {
      setUpdateLoading(false);
    }
  };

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
      // Update state locally
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: "cancelled" } : b))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel booking", { id: toastId });
    }
  };

  // Calculations for stats cards
  const totalBookings = bookings.length;
  const activeBookings = bookings.filter((b) => b.status === "confirmed").length;
  const cancelledBookings = bookings.filter((b) => b.status === "cancelled").length;
  
  const totalSpent = bookings
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === "all") return true;
    return b.status === bookingFilter;
  });

  const menuItems = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "bookings", label: "My Bookings", icon: <Calendar className="w-5 h-5" /> },
    { id: "food-orders", label: "Room Dining", icon: <Utensils className="w-5 h-5" /> },
    { id: "profile", label: "Edit Profile", icon: <Settings className="w-5 h-5" /> }
  ];

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen flex flex-col lg:flex-row">
      
      {/* Mobile Top Navbar Header */}
      <div className="lg:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-4 flex justify-between items-center z-40 sticky top-16">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg text-white">
            <Hotel className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-slate-900 dark:text-white">LuxeStay Portal</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar - Desktop static & Mobile off-canvas drawer */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 pt-20 pb-6 flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-[calc(100vh-5rem)] lg:sticky lg:top-20
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="space-y-6 px-4">
          
          {/* User brief profile summary */}
          <div className="flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700/50">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold uppercase shadow-sm">
              {user?.name ? user.name[0] : "U"}
            </div>
            <div className="truncate">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{user?.name}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSearchParams({ tab: item.id });
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                  activeTab === item.id
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/10 scale-[1.02]"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/40 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                <ChevronRight className={`w-4 h-4 opacity-50 ${activeTab === item.id ? "opacity-100" : "hidden lg:block"}`} />
              </button>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer Logout */}
        <div className="px-4 border-t border-slate-100 dark:border-slate-700 pt-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout Account</span>
          </button>
        </div>
      </div>

      {/* Backdrop overlay on mobile */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Main Page Area Container */}
      <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full pt-10 lg:pt-28">
        
        {/* Animated content switcher */}
        <AnimatePresence mode="wait">
          
          {/* Tab 1: Overview Dashboard */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              
              {/* Header Title */}
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Welcome Back, {user?.name}!</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Here is a quick overview of your luxury bookings and settings.</p>
              </div>

              {/* Booking Stats Cards Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                
                {/* Stats Card: Spent */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Total Spent</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">${totalSpent}</span>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>

                {/* Stats Card: Bookings Count */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Reservations</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{totalBookings}</span>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>

                {/* Stats Card: Active */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Active stays</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{activeBookings}</span>
                  </div>
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl text-emerald-600 dark:text-emerald-400">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                </div>

                {/* Stats Card: Cancelled */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Cancelled</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{cancelledBookings}</span>
                  </div>
                  <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-2xl text-red-600 dark:text-red-400">
                    <XCircle className="w-5 h-5" />
                  </div>
                </div>

              </div>

              {/* Profile Details & Recent Activity Card */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Profile Widget Card */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg flex items-center gap-2"><User className="w-5 h-5 text-blue-500" /> Account Profile</h3>
                  <div className="flex flex-col items-center text-center space-y-3 py-4">
                    <div className="w-20 h-20 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-extrabold text-2xl uppercase">
                      {user?.name ? user.name[0] : "U"}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-base">{user?.name}</h4>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1 bg-slate-100 dark:bg-slate-900 py-1 px-3.5 rounded-full border border-slate-200 dark:border-slate-800">Verified Guest</span>
                    </div>
                  </div>
                  <hr className="border-slate-100 dark:border-slate-700" />
                  <div className="space-y-3 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Email</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{user?.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Admin Role</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{user?.isAdmin ? "Administrator" : "Standard Guest"}</span>
                    </div>
                  </div>
                </div>

                {/* Recent Reservation Info Card */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-6 flex items-center gap-2"><Clock className="w-5 h-5 text-blue-500" /> Recent Booking</h3>
                    
                    {bookingsLoading ? (
                      <div className="animate-pulse h-28 bg-slate-100 dark:bg-slate-900 rounded-2xl w-full"></div>
                    ) : bookings.length === 0 ? (
                      <div className="text-center py-12 space-y-4">
                        <Info className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="text-sm text-slate-500 dark:text-slate-400">No active bookings found yet.</p>
                        <Link to="/rooms" className="text-xs font-bold text-blue-600 hover:underline">Find a Luxury Room →</Link>
                      </div>
                    ) : (
                      <div className="flex flex-col md:flex-row gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                        {bookings[0].room?.images && bookings[0].room.images.length > 0 && (
                          <img 
                            src={bookings[0].room.images[0]} 
                            alt={bookings[0].room.title}
                            className="w-full md:w-28 h-20 rounded-xl object-cover flex-shrink-0"
                          />
                        )}
                        <div className="space-y-1">
                          <span className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 py-0.5 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider">
                            {bookings[0].room?.roomType}
                          </span>
                          <h4 className="font-bold text-slate-900 dark:text-white text-base line-clamp-1">{bookings[0].room?.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Check-in: {new Date(bookings[0].checkInDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setSearchParams({ tab: "bookings" })}
                    className="mt-6 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline self-start flex items-center gap-1"
                  >
                    View booking history <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>

            </motion.div>
          )}

          {/* Tab 2: My Bookings tab */}
          {activeTab === "bookings" && (
            <motion.div
              key="bookings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              
              {/* Tab Header */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Booking History</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Manage your stays and cancellation details here.</p>
                </div>
                
                {/* Filter Selector tabs */}
                <div className="flex bg-white dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
                  {["all", "confirmed", "cancelled"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setBookingFilter(filter)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase cursor-pointer ${
                        bookingFilter === filter
                          ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bookings List container */}
              {bookingsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 rounded-3xl h-40 animate-pulse border border-slate-200 dark:border-slate-700" />
                  ))}
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl text-center border border-slate-200 dark:border-slate-700 max-w-xl mx-auto space-y-4">
                  <Calendar className="w-12 h-12 text-blue-500 mx-auto" />
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">No stays found</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">No reservations found matching "{bookingFilter}" status.</p>
                  <Link to="/rooms" className="inline-block bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors text-sm shadow-sm shadow-blue-500/15">
                    Find Luxury Rooms
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((booking) => {
                    const room = booking.room;
                    if (!room) return null;
                    const isConfirmed = booking.status === "confirmed";

                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={booking._id}
                        className="bg-white dark:bg-slate-800 rounded-3xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row gap-5"
                      >
                        {/* Thumbnail Image */}
                        <div className="w-full md:w-48 h-32 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 flex-shrink-0">
                          {room.images && room.images.length > 0 ? (
                            <img src={room.images[0]} alt={room.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold">No Image</div>
                          )}
                        </div>

                        {/* Description & info columns */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide">
                                {room.roomType}
                              </span>
                              <h3 className="font-bold text-slate-900 dark:text-white text-lg mt-1 line-clamp-1">{room.title}</h3>
                            </div>

                            {/* Status badge and actions */}
                            <div className="flex items-center gap-3">
                              {isConfirmed && (
                                <button
                                  onClick={() => handleCancelBooking(booking._id)}
                                  className="flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 border border-red-100 dark:border-red-900/30 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Cancel
                                </button>
                              )}
                              <span className={`py-1.5 px-3 rounded-xl text-xs font-extrabold uppercase tracking-wider ${
                                isConfirmed
                                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
                                  : "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                              }`}>
                                {booking.status}
                              </span>
                            </div>
                          </div>

                          {/* Date summary details */}
                          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 text-xs md:text-sm">
                            <div className="flex flex-wrap gap-4 text-slate-600 dark:text-slate-400">
                              <span><strong>In:</strong> {new Date(booking.checkInDate).toLocaleDateString()}</span>
                              <span><strong>Out:</strong> {new Date(booking.checkOutDate).toLocaleDateString()}</span>
                            </div>
                            <div className="text-slate-900 dark:text-white font-extrabold">
                              Total spent: ${booking.totalPrice}
                            </div>
                          </div>
                        </div>

                      </motion.div>
                    );
                  })}
                </div>
              )}

            </motion.div>
          )}

          {/* Tab 3: Edit profile form Tab */}
          {activeTab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-xl mx-auto w-full"
            >
              
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Profile Settings</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Update your contact profile name, email and password.</p>
              </div>

              {/* Form card */}
              <form onSubmit={handleUpdateProfile} className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
                
                {/* Full name input */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                {/* Email address input */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-slate-400"><Mail className="w-5 h-5" /></span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-12 pr-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                </div>

                <hr className="border-slate-100 dark:border-slate-700" />

                {/* Security change password notice */}
                <div className="flex gap-3 bg-blue-50 dark:bg-blue-900/10 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/20 text-xs md:text-sm text-blue-700 dark:text-blue-300">
                  <Shield className="w-5 h-5 flex-shrink-0" />
                  <p>Leave password fields blank if you do not wish to update your current login password.</p>
                </div>

                {/* Password field */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">New Password</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-slate-400"><Lock className="w-5 h-5" /></span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-12 pr-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm animate-none"
                    />
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Confirm Password</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-slate-400"><Lock className="w-5 h-5" /></span>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-12 pr-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm animate-none"
                    />
                  </div>
                </div>

                {/* Form submit */}
                <button
                  disabled={updateLoading}
                  type="submit"
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 font-extrabold rounded-2xl text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 transition-colors shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {updateLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Updating...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>

              </form>

            </motion.div>
          )}

          {/* TAB 4: ROOM DINING ORDERS */}
          {activeTab === "food-orders" && (
            <motion.div
              key="food-orders"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6 animate-none"
            >
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Room Service Orders</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Track your gourmet meals ordered directly to your room.</p>
              </div>

              {foodOrdersLoading ? (
                <div className="flex flex-col justify-center items-center py-20 gap-4">
                  <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                  <span className="text-slate-500 font-semibold text-sm">Fetching food orders...</span>
                </div>
              ) : foodOrders.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center">
                  <Utensils className="w-12 h-12 text-slate-400 mb-4" />
                  <h3 className="text-xl font-bold text-slate-950 dark:text-white mb-2">No dining orders found</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6">You haven't ordered any room service meals yet. Browse our premium menu and treat yourself!</p>
                  <Link to="/dining" className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md transition-transform active:scale-95">
                    Order Food Service
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {foodOrders.map((order) => (
                    <div 
                      key={order._id}
                      className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 border border-slate-100 dark:border-slate-700 shadow-sm space-y-6"
                    >
                      {/* Top bar info */}
                      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                        <div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Order Ref: {order._id}</span>
                          <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                            Placed on {new Date(order.createdAt).toLocaleDateString(undefined, {
                              year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <div className="flex flex-col md:items-end">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Bill</span>
                          <span className="text-2xl font-black text-blue-600 dark:text-blue-400">${order.totalPrice}</span>
                        </div>
                      </div>

                      {/* Items Ordered */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Items</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200/20 dark:border-slate-800/20">
                              <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                                {item.name} <span className="text-slate-400 font-medium text-xs">x{item.quantity}</span>
                              </span>
                              <span className="font-extrabold text-sm text-slate-900 dark:text-white">${item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Room and Status Tracker */}
                      <div className="pt-4 border-t border-slate-50 dark:border-slate-700 flex flex-col lg:flex-row lg:justify-between lg:items-center gap-6">
                        
                        {/* Room Location Info */}
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
                          <span className="bg-slate-100 dark:bg-slate-900 p-2 rounded-xl text-blue-600 dark:text-blue-400"><Clock className="w-5 h-5" /></span>
                          <span>Delivering to Room: <strong className="text-slate-950 dark:text-white">{order.roomNumber}</strong></span>
                        </div>

                        {/* Visual Tracker */}
                        {order.status === "cancelled" ? (
                          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider">
                            Order Cancelled
                          </div>
                        ) : (
                          <div className="flex-1 max-w-md w-full">
                            <div className="flex justify-between text-[10px] md:text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                              <span className={order.status !== "cancelled" ? "text-blue-600 dark:text-blue-400" : ""}>Placed</span>
                              <span className={["preparing", "out-for-delivery", "delivered"].includes(order.status) ? "text-blue-600 dark:text-blue-400" : ""}>Preparing</span>
                              <span className={["out-for-delivery", "delivered"].includes(order.status) ? "text-blue-600 dark:text-blue-400" : ""}>Out</span>
                              <span className={order.status === "delivered" ? "text-emerald-600" : ""}>Delivered</span>
                            </div>
                            
                            {/* Visual Progress Bar */}
                            <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden flex">
                              <div className={`h-full ${
                                order.status === "delivered" ? "bg-emerald-500 w-full" :
                                order.status === "out-for-delivery" ? "bg-blue-500 w-3/4" :
                                order.status === "preparing" ? "bg-blue-500 w-2/4" : "bg-blue-500 w-1/4"
                              } transition-all duration-500`} />
                            </div>
                          </div>
                        )}

                      </div>

                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
};

export default UserDashboard;
