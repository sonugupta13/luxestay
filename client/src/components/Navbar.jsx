import { useContext, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import { FaUser, FaSignOutAlt, FaMoon, FaSun, FaBars, FaTimes, FaHotel } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

const Navbar = () => {
  const { user, dispatch } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    dispatch({ type: "LOGOUT" });
    toast.success("Logged out successfully");
    navigate("/");
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Rooms", path: "/rooms" },
    { name: "Dining", path: "/dining" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header 
      className={`fixed top-0 w-full z-50 transition-all duration-300 glass-nav border-b border-slate-100 dark:border-slate-800/40 ${
        scrolled 
          ? "shadow-md py-3" 
          : "py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group z-50">
            <div className="bg-blue-600 p-2 rounded-lg group-hover:bg-blue-700 transition-colors">
              <FaHotel className="text-white text-xl" />
            </div>
            <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white">
              LuxeStay
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`relative text-sm font-medium transition-colors py-1.5 ${
                      isActive
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <motion.span 
                        layoutId="activeNavTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-4 pl-6 border-l border-slate-200 dark:border-slate-700">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <FaSun size={18} /> : <FaMoon size={18} />}
              </button>

              {user ? (
                <div className="flex items-center gap-4">
                  <Link to="/dashboard" className="text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400">
                    Dashboard
                  </Link>
                  {user.isAdmin && (
                    <Link to="/admin" className="text-sm font-medium text-amber-600 dark:text-amber-400 hover:text-amber-700">
                      Admin Panel
                    </Link>
                  )}
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 py-1.5 px-3 rounded-full border border-slate-200 dark:border-slate-700">
                    <FaUser className="text-blue-600 dark:text-blue-400" />
                    <span>{user.name}</span>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                    title="Logout"
                  >
                    <FaSignOutAlt size={18} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link 
                    to="/login" 
                    className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-3 py-2 transition-colors"
                  >
                    Log in
                  </Link>
                  <Link 
                    to="/register" 
                    className="text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 px-5 py-2.5 rounded-lg shadow-sm shadow-blue-200/50 dark:shadow-none transition-all active:scale-95"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-4 lg:hidden z-50">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === "dark" ? <FaSun size={18} /> : <FaMoon size={18} />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-600 dark:text-slate-300"
            >
              {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 w-full bg-white dark:bg-slate-900 shadow-xl border-t border-slate-100 dark:border-slate-800 lg:hidden"
          >
            <div className="px-4 py-6 space-y-4 flex flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-lg font-medium text-slate-800 dark:text-slate-200 py-2 border-b border-slate-100 dark:border-slate-800"
                >
                  {link.name}
                </Link>
              ))}
              
              {user ? (
                <>
                  <Link to="/dashboard" className="text-lg font-medium text-slate-800 dark:text-slate-200 py-2 border-b border-slate-100 dark:border-slate-800">
                    Dashboard
                  </Link>
                  {user.isAdmin && (
                    <Link to="/admin" className="text-lg font-medium text-amber-600 dark:text-amber-400 py-2 border-b border-slate-100 dark:border-slate-800">
                      Admin Dashboard
                    </Link>
                  )}
                  <div className="pt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                      <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-full">
                        <FaUser className="text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="font-medium">{user.name}</span>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-red-600 font-medium py-2 px-4 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <FaSignOutAlt />
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <div className="pt-4 grid grid-cols-2 gap-4">
                  <Link 
                    to="/login" 
                    className="text-center font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 py-3 rounded-xl"
                  >
                    Log in
                  </Link>
                  <Link 
                    to="/register" 
                    className="text-center font-medium text-white bg-blue-600 hover:bg-blue-700 py-3 rounded-xl"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
