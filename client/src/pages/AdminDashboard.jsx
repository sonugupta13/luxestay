import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import toast from "react-hot-toast";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell
} from "recharts";
import { 
  Users, Calendar, Shield, DollarSign, Hotel, Trash2, Edit, Plus, 
  Menu, X, ChevronRight, Check, XSquare, LogOut, LayoutDashboard, 
  RefreshCw, Info, Image, Eye, Settings, Briefcase, PlusCircle, MessageSquare, Utensils
} from "lucide-react";

const AdminDashboard = () => {
  const { user, dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  // Navigation tabs state
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Entities state
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [foodOrders, setFoodOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Food Modals state
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [foodModalMode, setFoodModalMode] = useState("create"); // "create" or "edit"
  const [selectedFoodId, setSelectedFoodId] = useState(null);
  const [diningSubTab, setDiningSubTab] = useState("menu"); // "menu" or "orders"
  const [foodForm, setFoodForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Starters",
    isVeg: true,
    inStock: true,
    image: ""
  });

  // Modals state
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [roomModalMode, setRoomModalMode] = useState("create"); // "create" or "edit"
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Room Form state
  const [roomForm, setRoomForm] = useState({
    title: "",
    price: "",
    description: "",
    roomType: "Standard",
    capacity: 2,
    images: [],
    amenities: ""
  });

  useEffect(() => {
    if (!user || !user.isAdmin) {
      toast.error("Access denied. Admin role required.");
      navigate("/");
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${user.token}` };

      const [roomsRes, bookingsRes, usersRes, contactsRes, foodRes, ordersRes] = await Promise.all([
        axios.get("/api/rooms"),
        axios.get("/api/bookings", { headers }),
        axios.get("/api/auth/users", { headers }),
        axios.get("/api/contacts", { headers }),
        axios.get("/api/food/all", { headers }),
        axios.get("/api/food/orders", { headers })
      ]);

      setRooms(roomsRes.data);
      setBookings(bookingsRes.data);
      setUsers(usersRes.data);
      setContacts(contactsRes.data);
      setFoodItems(foodRes.data);
      setFoodOrders(ordersRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    toast.success("Logged out successfully");
    navigate("/");
  };

  // ROOM CRUD ACTIONS
  const openRoomModal = (mode, room = null) => {
    setRoomModalMode(mode);
    if (mode === "edit" && room) {
      setSelectedRoomId(room._id);
      setRoomForm({
        title: room.title,
        price: room.price,
        description: room.description,
        roomType: room.roomType,
        capacity: room.capacity,
        images: room.images || [],
        amenities: room.amenities.join(", ")
      });
    } else {
      setSelectedRoomId(null);
      setRoomForm({
        title: "",
        price: "",
        description: "",
        roomType: "Standard",
        capacity: 2,
        images: [],
        amenities: ""
      });
    }
    setShowRoomModal(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Validation
    const validFiles = [];
    const maxFileSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    for (let file of files) {
      if (file.size > maxFileSize) {
        toast.error(`${file.name} is too large. Max size is 5MB.`);
        continue;
      }
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name} has an invalid format. Allowed formats: JPG, JPEG, PNG, WEBP.`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    // Limit maximum 5 images total
    if (roomForm.images.length + validFiles.length > 5) {
      toast.error("You can upload a maximum of 5 images per room.");
      return;
    }

    const formData = new FormData();
    validFiles.forEach((file) => {
      formData.append("images", file);
    });

    const headers = {
      Authorization: `Bearer ${user.token}`,
      "Content-Type": "multipart/form-data",
    };

    setUploading(true);
    const toastId = toast.loading("Uploading images...");
    try {
      const res = await axios.post("/api/upload", formData, { headers });
      const uploadedImageUrls = res.data.map((item) => item.url);
      setRoomForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedImageUrls],
      }));
      toast.success("Images uploaded successfully!", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed", { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async (imgUrl) => {
    // If image is stored in the local server uploads folder, delete it from disk
    if (imgUrl.includes("/uploads/")) {
      const filename = imgUrl.split("/").pop();
      try {
        const headers = { Authorization: `Bearer ${user.token}` };
        await axios.delete(`/api/upload/${filename}`, { headers });
      } catch (err) {
        console.error("Failed to delete file from disk:", err);
      }
    }

    setRoomForm((prev) => ({
      ...prev,
      images: prev.images.filter((url) => url !== imgUrl),
    }));
    toast.success("Image removed");
  };

  const handleRoomSubmit = async (e) => {
    e.preventDefault();
    const headers = { Authorization: `Bearer ${user.token}` };

    const formattedData = {
      ...roomForm,
      price: Number(roomForm.price),
      capacity: Number(roomForm.capacity),
      images: roomForm.images,
      amenities: roomForm.amenities.split(",").map(a => a.trim()).filter(a => a !== "")
    };

    const toastId = toast.loading(roomModalMode === "create" ? "Creating room..." : "Updating room...");
    try {
      if (roomModalMode === "create") {
        const res = await axios.post("/api/rooms", formattedData, { headers });
        setRooms(prev => [res.data, ...prev]);
        toast.success("Room created successfully", { id: toastId });
      } else {
        const res = await axios.put(`/api/rooms/${selectedRoomId}`, formattedData, { headers });
        setRooms(prev => prev.map(r => r._id === selectedRoomId ? res.data : r));
        toast.success("Room updated successfully", { id: toastId });
      }
      setShowRoomModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save room", { id: toastId });
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading("Deleting room...");

    try {
      await axios.delete(`/api/rooms/${roomId}`, { headers });
      setRooms(prev => prev.filter(r => r._id !== roomId));
      toast.success("Room deleted successfully", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete room", { id: toastId });
    }
  };

  // BOOKING ACTIONS
  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    if (!window.confirm(`Are you sure you want to set booking status to ${newStatus}?`)) return;

    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading("Updating status...");

    try {
      const res = await axios.put(`/api/bookings/${bookingId}`, { status: newStatus }, { headers });
      setBookings(prev => prev.map(b => b._id === bookingId ? res.data : b));
      toast.success("Booking status updated", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update booking status", { id: toastId });
    }
  };

  // USER MANAGEMENT ACTIONS
  const handleToggleUserAdmin = async (targetUser) => {
    if (targetUser._id === user._id) {
      toast.error("You cannot revoke your own admin rights!");
      return;
    }

    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading("Updating user role...");

    try {
      const res = await axios.put(`/api/auth/users/${targetUser._id}`, { isAdmin: !targetUser.isAdmin }, { headers });
      setUsers(prev => prev.map(u => u._id === targetUser._id ? res.data : u));
      toast.success("User role updated successfully", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update user role", { id: toastId });
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (targetUser._id === user._id) {
      toast.error("You cannot delete your own account!");
      return;
    }

    if (!window.confirm(`Are you sure you want to permanently delete user ${targetUser.name}?`)) return;

    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading("Deleting user...");

    try {
      await axios.delete(`/api/auth/users/${targetUser._id}`, { headers });
      setUsers(prev => prev.filter(u => u._id !== targetUser._id));
      toast.success("User deleted successfully", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete user", { id: toastId });
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm("Are you sure you want to permanently delete this message?")) return;

    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading("Deleting message...");

    try {
      await axios.delete(`/api/contacts/${contactId}`, { headers });
      setContacts(prev => prev.filter(c => c._id !== contactId));
      toast.success("Message deleted successfully", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete message", { id: toastId });
    }
  };

  const handleDeleteFood = async (foodId) => {
    if (!window.confirm("Are you sure you want to permanently delete this food item?")) return;

    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading("Deleting food item...");

    try {
      await axios.delete(`/api/food/${foodId}`, { headers });
      setFoodItems(prev => prev.filter(item => item._id !== foodId));
      toast.success("Food item deleted successfully", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete food item", { id: toastId });
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading("Updating order status...");

    try {
      const res = await axios.put(`/api/food/orders/${orderId}`, { status: newStatus }, { headers });
      setFoodOrders(prev => prev.map(order => order._id === orderId ? res.data : order));
      toast.success("Order status updated successfully", { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update order status", { id: toastId });
    }
  };

  const handleCreateOrUpdateFood = async (e) => {
    e.preventDefault();
    if (!foodForm.name || !foodForm.description || !foodForm.price || !foodForm.category) {
      toast.error("Please fill in all required fields");
      return;
    }

    const headers = { Authorization: `Bearer ${user.token}` };
    const toastId = toast.loading(foodModalMode === "create" ? "Creating dish..." : "Updating dish...");

    try {
      if (foodModalMode === "create") {
        const res = await axios.post("/api/food", foodForm, { headers });
        setFoodItems(prev => [...prev, res.data]);
        toast.success("Food item created successfully", { id: toastId });
      } else {
        const res = await axios.put(`/api/food/${selectedFoodId}`, foodForm, { headers });
        setFoodItems(prev => prev.map(item => item._id === selectedFoodId ? res.data : item));
        toast.success("Food item updated successfully", { id: toastId });
      }
      setShowFoodModal(false);
      setFoodForm({ name: "", description: "", price: "", category: "Starters", isVeg: true, inStock: true, image: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed", { id: toastId });
    }
  };

  // CALCULATING ANALYTICS
  const totalUsers = users.length;
  const totalBookingsCount = bookings.length;
  const totalRooms = rooms.length;
  const totalRevenue = bookings
    .filter(b => b.status === "confirmed")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  // Generate charts data
  const revenueChartData = bookings
    .filter(b => b.status === "confirmed")
    .slice(-7)
    .map(b => ({
      name: new Date(b.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      amount: b.totalPrice
    }));

  const roomTypeDistribution = rooms.reduce((acc, r) => {
    const existing = acc.find(item => item.name === r.roomType);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ name: r.roomType, count: 1 });
    }
    return acc;
  }, []);

  const menuItems = [
    { id: "overview", label: "Dashboard overview", icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: "rooms", label: "Manage Rooms", icon: <Hotel className="w-5 h-5" /> },
    { id: "bookings", label: "Manage Bookings", icon: <Calendar className="w-5 h-5" /> },
    { id: "users", label: "Manage Users", icon: <Users className="w-5 h-5" /> },
    { id: "dining", label: "Manage Dining", icon: <Utensils className="w-5 h-5" /> },
    { id: "messages", label: "Customer Messages", icon: <MessageSquare className="w-5 h-5" /> }
  ];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 min-h-screen flex flex-col justify-center items-center gap-4">
        <RefreshCw className="w-10 h-10 text-blue-600 animate-spin" />
        <span className="font-semibold text-slate-600 dark:text-slate-400">Loading Administrator Dashboard...</span>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen flex flex-col lg:flex-row">
      
      {/* Mobile Top Navbar */}
      <div className="lg:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-4 py-4 flex justify-between items-center z-40 sticky top-16">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg text-white">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-slate-900 dark:text-white">LuxeStay Admin</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Controls */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 pt-20 pb-6 flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-[calc(100vh-5rem)] lg:sticky lg:top-20
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="space-y-6 px-4">
          <div className="flex items-center gap-2.5 p-2 bg-blue-500/10 rounded-2xl border border-blue-500/15">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold uppercase shadow-sm">
              {user?.name ? user.name[0] : "A"}
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-white text-xs truncate">{user?.name}</h4>
              <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">System Admin</p>
            </div>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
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

        <div className="px-4 border-t border-slate-100 dark:border-slate-700 pt-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout Portal</span>
          </button>
        </div>
      </div>

      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full pt-10 lg:pt-28 overflow-x-hidden">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: OVERVIEW AND ANALYTICS */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Admin Analytics</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">System performance metrics and overview.</p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                
                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Total Users</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{totalUsers}</span>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Total Bookings</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{totalBookingsCount}</span>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                    <Calendar className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Total Rooms</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">{totalRooms}</span>
                  </div>
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl text-emerald-600 dark:text-emerald-400">
                    <Hotel className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start justify-between">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Revenue</span>
                    <span className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">${totalRevenue}</span>
                  </div>
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl text-emerald-600 dark:text-emerald-400">
                    <DollarSign className="w-5 h-5" />
                  </div>
                </div>

              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Revenue Chart */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Revenue Flow (Recent Stays)</h3>
                  <div className="h-64">
                    {revenueChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueChartData}>
                          <defs>
                            <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700" />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                          <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
                          <Area type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAmt)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">No revenue data to chart</div>
                    )}
                  </div>
                </div>

                {/* Rooms Distribution Chart */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Room Inventory Distribution</h3>
                  <div className="h-64">
                    {roomTypeDistribution.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={roomTypeDistribution}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700" />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                          <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
                          <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                            {roomTypeDistribution.map((entry, idx) => {
                              const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ec4899"];
                              return <Cell key={`cell-${idx}`} fill={colors[idx % colors.length]} />;
                            })}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">No room data to chart</div>
                    )}
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* TAB 2: MANAGE ROOMS */}
          {activeTab === "rooms" && (
            <motion.div
              key="rooms"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Room Inventory</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Create, edit, or delete suites and solo rooms.</p>
                </div>
                <button
                  onClick={() => openRoomModal("create")}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-2xl text-sm transition-all shadow-md shadow-blue-500/10 cursor-pointer active:scale-97"
                >
                  <PlusCircle className="w-4 h-4" /> Add New Room
                </button>
              </div>

              {/* Rooms datatable list */}
              <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        <th className="py-4 px-6">Room details</th>
                        <th className="py-4 px-6">Type</th>
                        <th className="py-4 px-6">Capacity</th>
                        <th className="py-4 px-6">Price</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                      {rooms.map((room) => (
                        <tr key={room._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              {room.images && room.images.length > 0 ? (
                                <img src={room.images[0]} alt={room.title} className="w-12 h-9 rounded-lg object-cover" />
                              ) : (
                                <div className="w-12 h-9 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-[10px] text-slate-400 font-bold">No Image</div>
                              )}
                              <div>
                                <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1">{room.title}</h4>
                                <span className={`text-[10px] font-bold ${room.availability ? "text-emerald-500" : "text-red-500"}`}>
                                  {room.availability ? "✓ Available" : "✗ Booked"}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">{room.roomType}</td>
                          <td className="py-4 px-6 text-slate-500 dark:text-slate-400">{room.capacity} Guests</td>
                          <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">${room.price}/night</td>
                          <td className="py-4 px-6 text-right space-x-2">
                            <button
                              onClick={() => openRoomModal("edit", room)}
                              className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl transition-colors cursor-pointer"
                              title="Edit Room"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteRoom(room._id)}
                              className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 rounded-xl transition-colors cursor-pointer"
                              title="Delete Room"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: MANAGE BOOKINGS */}
          {activeTab === "bookings" && (
            <motion.div
              key="bookings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">System Bookings</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Review, confirm, or cancel all customer reservations.</p>
              </div>

              {/* Bookings table */}
              <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        <th className="py-4 px-6">Customer</th>
                        <th className="py-4 px-6">Room Detail</th>
                        <th className="py-4 px-6">Dates</th>
                        <th className="py-4 px-6">Price</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                      {bookings.map((booking) => {
                        const isConfirmed = booking.status === "confirmed";
                        return (
                          <tr key={booking._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-4 px-6">
                              <div className="space-y-0.5">
                                <h4 className="font-bold text-slate-900 dark:text-white">{booking.user?.name || "Deleted User"}</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{booking.user?.email || "N/A"}</p>
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              <div className="space-y-0.5">
                                <h4 className="font-bold text-slate-800 dark:text-slate-200">{booking.room?.title || "Deleted Room"}</h4>
                                <span className="text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                  {booking.room?.roomType || "N/A"}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-xs text-slate-700 dark:text-slate-300">
                              <div className="space-y-1">
                                <div><strong>In:</strong> {new Date(booking.checkInDate).toLocaleDateString()}</div>
                                <div><strong>Out:</strong> {new Date(booking.checkOutDate).toLocaleDateString()}</div>
                              </div>
                            </td>
                            <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">${booking.totalPrice}</td>
                            <td className="py-4 px-6">
                              <span className={`py-1 px-3 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                                isConfirmed
                                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400"
                                  : "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right space-x-2">
                              {booking.status === "pending" && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(booking._id, "confirmed")}
                                  className="p-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl transition-colors cursor-pointer"
                                  title="Confirm Reservation"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                              {isConfirmed && (
                                <button
                                  onClick={() => handleUpdateBookingStatus(booking._id, "cancelled")}
                                  className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 rounded-xl transition-colors cursor-pointer"
                                  title="Cancel Reservation"
                                >
                                  <XSquare className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: MANAGE USERS */}
          {activeTab === "users" && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Registered Accounts</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Update role settings or delete registered guest accounts.</p>
              </div>

              {/* Users list table */}
              <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        <th className="py-4 px-6">Name</th>
                        <th className="py-4 px-6">Email</th>
                        <th className="py-4 px-6">Security Access</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                      {users.map((targetUser) => (
                        <tr key={targetUser._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">{targetUser.name}</td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-300">{targetUser.email}</td>
                          <td className="py-4 px-6">
                            <span className={`py-1 px-3.5 rounded-full text-xs font-bold ${
                              targetUser.isAdmin 
                                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
                                : "bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400"
                            }`}>
                              {targetUser.isAdmin ? "Administrator" : "Guest User"}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right space-x-2">
                            <button
                              onClick={() => handleToggleUserAdmin(targetUser)}
                              disabled={targetUser._id === user._id}
                              className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                              title={targetUser.isAdmin ? "Revoke Admin Role" : "Grant Admin Role"}
                            >
                              <Shield className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(targetUser)}
                              disabled={targetUser._id === user._id}
                              className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 rounded-xl transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Delete Account"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4.5: MANAGE DINING */}
          {activeTab === "dining" && (
            <motion.div
              key="dining"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">In-Room Dining</h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Configure menu items or manage room service food orders.</p>
                </div>
                
                {/* Sub Tab Controls */}
                <div className="flex gap-2 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40">
                  <button
                    onClick={() => setDiningSubTab("menu")}
                    className={`px-5 py-2 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                      diningSubTab === "menu"
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    Dining Menu
                  </button>
                  <button
                    onClick={() => setDiningSubTab("orders")}
                    className={`px-5 py-2 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                      diningSubTab === "orders"
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    Service Orders
                  </button>
                </div>
              </div>

              {diningSubTab === "menu" ? (
                <div className="space-y-6">
                  {/* Menu Top Bar */}
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Dishes List</h2>
                    <button
                      onClick={() => {
                        setFoodModalMode("create");
                        setFoodForm({ name: "", description: "", price: "", category: "Starters", isVeg: true, inStock: true, image: "" });
                        setShowFoodModal(true);
                      }}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl shadow-md flex items-center gap-2 text-xs transition-transform active:scale-95 cursor-pointer animate-none"
                    >
                      <Plus className="w-4 h-4" /> Add Dish
                    </button>
                  </div>

                  {/* Food Items Table */}
                  <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            <th className="py-4 px-6">Name</th>
                            <th className="py-4 px-6">Category</th>
                            <th className="py-4 px-6">Price</th>
                            <th className="py-4 px-6">Status</th>
                            <th className="py-4 px-6 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                          {foodItems.length === 0 ? (
                            <tr>
                              <td colSpan="5" className="py-8 px-6 text-center text-slate-500 dark:text-slate-400">
                                No dishes in the menu yet. Click "Add Dish" to seed some.
                              </td>
                            </tr>
                          ) : (
                            foodItems.map((item) => (
                              <tr key={item._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2.5 h-2.5 border flex items-center justify-center rounded-[1px] ${item.isVeg ? "border-emerald-600" : "border-red-600"}`}>
                                      <div className={`w-1 h-1 rounded-full ${item.isVeg ? "bg-emerald-600" : "bg-red-600"}`} />
                                    </div>
                                    <span className="font-bold text-slate-900 dark:text-white">{item.name}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-slate-600 dark:text-slate-300 font-medium">{item.category}</td>
                                <td className="py-4 px-6 text-slate-900 dark:text-white font-extrabold">${item.price}</td>
                                <td className="py-4 px-6">
                                  <span className={`py-1 px-3.5 rounded-full text-xs font-bold ${
                                    item.inStock 
                                      ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400" 
                                      : "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                                  }`}>
                                    {item.inStock ? "In Stock" : "Out of Stock"}
                                  </span>
                                </td>
                                <td className="py-4 px-6 text-right space-x-2">
                                  <button
                                    onClick={() => {
                                      setFoodModalMode("edit");
                                      setSelectedFoodId(item._id);
                                      setFoodForm({
                                        name: item.name,
                                        description: item.description,
                                        price: item.price,
                                        category: item.category,
                                        isVeg: item.isVeg,
                                        inStock: item.inStock,
                                        image: item.image
                                      });
                                      setShowFoodModal(true);
                                    }}
                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300 rounded-xl transition-colors cursor-pointer animate-none"
                                    title="Edit Item"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteFood(item._id)}
                                    className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 rounded-xl transition-colors cursor-pointer animate-none"
                                    title="Delete Item"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Food Orders Table */}
                  <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            <th className="py-4 px-6">Customer</th>
                            <th className="py-4 px-6">Room</th>
                            <th className="py-4 px-6">Items Ordered</th>
                            <th className="py-4 px-6">Bill</th>
                            <th className="py-4 px-6">Status</th>
                            <th className="py-4 px-6">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                          {foodOrders.length === 0 ? (
                            <tr>
                              <td colSpan="6" className="py-8 px-6 text-center text-slate-500 dark:text-slate-400">
                                No room service orders received yet.
                              </td>
                            </tr>
                          ) : (
                            foodOrders.map((order) => (
                              <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                <td className="py-4 px-6">
                                  <div className="flex flex-col">
                                    <span className="font-bold text-slate-900 dark:text-white">{order.user?.name || "Guest User"}</span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">{order.user?.email || ""}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">{order.roomNumber}</td>
                                <td className="py-4 px-6 text-slate-600 dark:text-slate-300 max-w-xs truncate" title={order.items.map(i => `${i.name} x${i.quantity}`).join(', ')}>
                                  {order.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                                </td>
                                <td className="py-4 px-6 text-blue-600 dark:text-blue-400 font-extrabold">${order.totalPrice}</td>
                                <td className="py-4 px-6">
                                  <select
                                    value={order.status}
                                    onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                                    className={`py-1.5 px-3.5 rounded-full text-xs font-bold border-none outline-none cursor-pointer ${
                                      order.status === "delivered" ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400" :
                                      order.status === "out-for-delivery" ? "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400" :
                                      order.status === "preparing" ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400" :
                                      order.status === "cancelled" ? "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400" :
                                      "bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400"
                                    }`}
                                  >
                                    <option value="pending">Pending</option>
                                    <option value="preparing">Preparing</option>
                                    <option value="out-for-delivery">Out for Delivery</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                  </select>
                                </td>
                                <td className="py-4 px-6 text-slate-500 dark:text-slate-400">
                                  {new Date(order.createdAt).toLocaleDateString(undefined, {
                                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                  })}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 5: CUSTOMER MESSAGES */}
          {activeTab === "messages" && (
            <motion.div
              key="messages"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Customer Messages</h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Read and manage inquiries sent through the contact form.</p>
              </div>

              {/* Messages list table */}
              <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        <th className="py-4 px-6">Name</th>
                        <th className="py-4 px-6">Email</th>
                        <th className="py-4 px-6">Message</th>
                        <th className="py-4 px-6">Date</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                      {contacts.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="py-8 px-6 text-center text-slate-500 dark:text-slate-400">
                            No messages received yet.
                          </td>
                        </tr>
                      ) : (
                        contacts.map((c) => (
                          <tr key={c._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">{c.firstName} {c.lastName}</td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-300">{c.email}</td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-300 max-w-xs truncate" title={c.message}>{c.message}</td>
                            <td className="py-4 px-6 text-slate-500 dark:text-slate-400">
                              {new Date(c.createdAt).toLocaleDateString(undefined, {
                                year: 'numeric', month: 'short', day: 'numeric',
                                hour: '2-digit', minute: '2-digit'
                              })}
                            </td>
                            <td className="py-4 px-6 text-right">
                              <button
                                onClick={() => handleDeleteContact(c._id)}
                                className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 rounded-xl transition-colors cursor-pointer"
                                title="Delete Message"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* CREATE & EDIT ROOM MODAL POPUP */}
      <AnimatePresence>
        {showRoomModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto space-y-6"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-700">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Hotel className="w-5 h-5 text-blue-500" />
                  {roomModalMode === "create" ? "Add New Room" : "Edit Room Details"}
                </h3>
                <button 
                  onClick={() => setShowRoomModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleRoomSubmit} className="space-y-4">
                
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Room Title</label>
                  <input
                    type="text"
                    required
                    value={roomForm.title}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g. Presidential Ocean Penthouse"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Price */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Price ($ per night)</label>
                    <input
                      type="number"
                      required
                      value={roomForm.price}
                      onChange={(e) => setRoomForm(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="e.g. 350"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>

                  {/* Capacity */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Max Capacity</label>
                    <input
                      type="number"
                      required
                      value={roomForm.capacity}
                      onChange={(e) => setRoomForm(prev => ({ ...prev, capacity: e.target.value }))}
                      placeholder="e.g. 4"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {/* Room Type */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Room Classification</label>
                    <select
                      value={roomForm.roomType}
                      onChange={(e) => setRoomForm(prev => ({ ...prev, roomType: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    >
                      <option value="Standard">Standard</option>
                      <option value="Deluxe">Deluxe</option>
                      <option value="Suite">Suite</option>
                      <option value="Penthouse">Penthouse</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Description</label>
                  <textarea
                    required
                    value={roomForm.description}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter detailed room description and location views..."
                    className="w-full min-h-[80px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none text-sm"
                  />
                </div>

                {/* Image Upload System */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1">
                    <Image className="w-3.5 h-3.5" /> Room Images (Max 5 images, JPG/PNG/WEBP, Max 5MB each)
                  </label>
                  
                  <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900/80 transition-colors cursor-pointer group">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    
                    <div className="flex flex-col items-center justify-center text-center space-y-2 pointer-events-none">
                      {uploading ? (
                        <>
                          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Uploading your assets...</span>
                        </>
                      ) : (
                        <>
                          <PlusCircle className="w-8 h-8 text-slate-400 group-hover:text-blue-500 transition-colors" />
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Drag & drop or click to upload</span>
                          <span className="text-[10px] text-slate-400">Supported files: JPG, JPEG, PNG, WEBP</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Previews Grid */}
                  {roomForm.images && roomForm.images.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      {roomForm.images.map((imgUrl, index) => (
                        <div 
                          key={index} 
                          className="relative group rounded-xl overflow-hidden aspect-video border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 shadow-sm"
                        >
                          <img src={imgUrl} alt={`Room preview ${index + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(imgUrl)}
                            className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
                          >
                            <Trash2 className="w-5 h-5 text-white hover:text-red-400 hover:scale-110 transition-all" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Amenities */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Amenities (Comma separated)</label>
                  <input
                    type="text"
                    value={roomForm.amenities}
                    onChange={(e) => setRoomForm(prev => ({ ...prev, amenities: e.target.value }))}
                    placeholder="Free Wi-Fi, Private Pool, Air Conditioning, Flat-screen Smart TV"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowRoomModal(false)}
                    className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors text-sm shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    {roomModalMode === "create" ? "Create Room" : "Save Changes"}
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE & EDIT FOOD MODAL POPUP */}
      <AnimatePresence>
        {showFoodModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-100 dark:border-slate-700 max-h-[90vh] overflow-y-auto space-y-6"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-700">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-blue-500" />
                  {foodModalMode === "create" ? "Add New Dish" : "Edit Dish Details"}
                </h3>
                <button 
                  onClick={() => setShowFoodModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateOrUpdateFood} className="space-y-4">
                
                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Dish Name</label>
                  <input 
                    type="text"
                    required
                    value={foodForm.name}
                    onChange={(e) => setFoodForm({ ...foodForm, name: e.target.value })}
                    placeholder="e.g. Garlic Bread"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Description</label>
                  <textarea 
                    rows="3"
                    required
                    value={foodForm.description}
                    onChange={(e) => setFoodForm({ ...foodForm, description: e.target.value })}
                    placeholder="Short description of ingredients..."
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                {/* Price and Category */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Price ($)</label>
                    <input 
                      type="number"
                      required
                      value={foodForm.price}
                      onChange={(e) => setFoodForm({ ...foodForm, price: parseFloat(e.target.value) })}
                      placeholder="e.g. 10"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Category</label>
                    <select 
                      value={foodForm.category}
                      onChange={(e) => setFoodForm({ ...foodForm, category: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm font-semibold animate-none"
                    >
                      <option value="Starters">Starters</option>
                      <option value="Mains">Mains</option>
                      <option value="Desserts">Desserts</option>
                      <option value="Beverages">Beverages</option>
                    </select>
                  </div>
                </div>

                {/* Image URL */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Image URL</label>
                  <input 
                    type="text"
                    value={foodForm.image}
                    onChange={(e) => setFoodForm({ ...foodForm, image: e.target.value })}
                    placeholder="https://images.unsplash.com/... (optional)"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={foodForm.isVeg}
                      onChange={(e) => setFoodForm({ ...foodForm, isVeg: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Vegetarian</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={foodForm.inStock}
                      onChange={(e) => setFoodForm({ ...foodForm, inStock: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">In Stock</span>
                  </label>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowFoodModal(false)}
                    className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors text-sm cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors text-sm shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    {foodModalMode === "create" ? "Create Dish" : "Save Changes"}
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminDashboard;
