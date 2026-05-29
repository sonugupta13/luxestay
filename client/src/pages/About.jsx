import { motion } from "framer-motion";

const About = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-6">Redefining Luxury Travel</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
            Founded in 2026, LuxeStay was born from a simple idea: booking a luxury hotel should be as seamless and enjoyable as the stay itself.
          </p>
          <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            We partner with the world's most extraordinary properties to bring you curated experiences, ensuring that every trip you take is memorable, comfortable, and absolutely flawless.
          </p>
        </div>
        <div className="relative h-96 rounded-2xl overflow-hidden shadow-2xl">
          <img 
            src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80" 
            alt="Luxury Hotel" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="bg-slate-900 text-white rounded-3xl p-12 text-center mb-20">
        <h2 className="text-3xl font-bold mb-12">By The Numbers</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="text-5xl font-bold text-blue-400 mb-2">500+</div>
            <div className="text-slate-400 font-medium">Luxury Properties</div>
          </div>
          <div>
            <div className="text-5xl font-bold text-blue-400 mb-2">120</div>
            <div className="text-slate-400 font-medium">Countries</div>
          </div>
          <div>
            <div className="text-5xl font-bold text-blue-400 mb-2">2M+</div>
            <div className="text-slate-400 font-medium">Happy Guests</div>
          </div>
          <div>
            <div className="text-5xl font-bold text-blue-400 mb-2">4.9/5</div>
            <div className="text-slate-400 font-medium">Average Rating</div>
          </div>
        </div>
      </div>

      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Our Mission</h2>
        <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          To connect discerning travelers with exceptional properties worldwide, providing a booking platform that prioritizes design, reliability, and unparalleled customer service.
        </p>
      </div>
    </motion.div>
  );
};

export default About;
