const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Hotel = require('./models/Hotel');

dotenv.config();

const dummyHotels = [
  {
    name: "Grand Horizon Resort",
    type: "Resort",
    city: "Maldives",
    address: "Male Atoll",
    distance: "500m from beach",
    photos: ["https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"],
    title: "Beautiful Beach Resort",
    desc: "Experience ultimate luxury at our overwater bungalows. Wake up to the sound of waves and dive into the crystal clear ocean right from your deck.",
    rating: 4.8,
    cheapestPrice: 250,
    featured: true
  },
  {
    name: "Urban Boutique Hotel",
    type: "Hotel",
    city: "New York",
    address: "123 Manhattan Ave",
    distance: "2km from center",
    photos: ["https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"],
    title: "Modern City Center Hotel",
    desc: "A chic, modern boutique hotel right in the heart of New York. Steps away from the best restaurants and theaters.",
    rating: 4.5,
    cheapestPrice: 180,
    featured: true
  },
  {
    name: "Alpine Retreat",
    type: "Resort",
    city: "Swiss Alps",
    address: "Zermatt Valley",
    distance: "100m from ski lift",
    photos: ["https://images.unsplash.com/photo-1502759683299-cdcd6974244f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"],
    title: "Cozy Ski Resort",
    desc: "Escape to our snowy paradise. Perfect for ski lovers with ski-in/ski-out access and a world-class heated indoor spa.",
    rating: 4.9,
    cheapestPrice: 320,
    featured: true
  },
  {
    name: "Desert Oasis Lodge",
    type: "Lodge",
    city: "Dubai",
    address: "Sand Dune Road 12",
    distance: "15km from city",
    photos: ["https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"],
    title: "Luxury in the Sands",
    desc: "Experience Arabian hospitality in our luxury desert lodge. Features private plunge pools and guided desert safaris.",
    rating: 4.7,
    cheapestPrice: 400,
    featured: false
  },
  {
    name: "Sakura Inn",
    type: "Ryokan",
    city: "Kyoto",
    address: "Gion District",
    distance: "500m from center",
    photos: ["https://images.unsplash.com/photo-1542314831-c6a4d14d8387?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"],
    title: "Traditional Japanese Experience",
    desc: "A traditional Japanese ryokan featuring tatami rooms, hot spring baths (onsen), and multi-course kaiseki dinners.",
    rating: 4.6,
    cheapestPrice: 200,
    featured: false
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing hotels
    await Hotel.deleteMany({});
    console.log('Cleared existing hotels');
    
    // Insert new hotels
    await Hotel.insertMany(dummyHotels);
    console.log('Dummy hotels seeded successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error with seeding data:', error);
    process.exit(1);
  }
};

seedDB();
