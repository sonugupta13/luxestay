const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Room = require('./models/Room');

dotenv.config();

const dummyRooms = [
  {
    title: "Ocean View Suite",
    price: 450,
    description: "A beautiful suite with a breathtaking view of the ocean. Includes a private balcony, king-sized bed, and a luxury jacuzzi. Perfect for couples looking for a romantic getaway or anyone who wants to wake up to the sound of waves.",
    images: [
      "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80"
    ],
    roomType: "Suite",
    availability: true,
    capacity: 2,
    amenities: ["Free High-speed Wi-Fi", "Private Ocean Balcony", "Luxury Jacuzzi", "King size bed", "Minibar", "24/7 Room Service", "Nespresso Coffee Maker"],
    reviews: [
      {
        name: "Aarav Sharma",
        rating: 5,
        comment: "Absolutely breathtaking! The view from the balcony was incredible, and the jacuzzi was the highlight of our stay. Highly recommend!",
        createdAt: new Date("2026-05-15")
      },
      {
        name: "Priya Patel",
        rating: 5,
        comment: "Luxurious suite with premium services. The staff was incredibly welcoming and attentive.",
        createdAt: new Date("2026-05-20")
      }
    ]
  },
  {
    title: "Standard City Room",
    price: 150,
    description: "Comfortable standard room with stunning city views. Features a queen bed, work desk, and high-speed WiFi. An ideal choice for business travelers and tourists looking for comfort and convenience in the heart of the city.",
    images: [
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80"
    ],
    roomType: "Standard",
    availability: true,
    capacity: 2,
    amenities: ["Free High-speed Wi-Fi", "Work Desk", "Air Conditioning", "Flat-screen TV", "In-room Safe", "Shower Toiletries"],
    reviews: [
      {
        name: "Rahul Verma",
        rating: 4,
        comment: "Cozy and perfect for a business trip. High-speed internet worked flawlessly.",
        createdAt: new Date("2026-05-10")
      },
      {
        name: "Neha Gupta",
        rating: 4,
        comment: "Great location and clean room. Slightly small but had everything I needed.",
        createdAt: new Date("2026-05-12")
      }
    ]
  },
  {
    title: "Deluxe Family Room",
    price: 280,
    description: "Spacious deluxe room perfect for families or small groups. Includes two queen beds, a cozy sitting area, and child-friendly amenities. Enjoy quality time together with plenty of space to relax after a long day of sightseeing.",
    images: [
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80"
    ],
    roomType: "Deluxe",
    availability: true,
    capacity: 4,
    amenities: ["Free High-speed Wi-Fi", "Two Queen Beds", "Flat-screen Smart TV", "Air Conditioning", "Mini Fridge", "Child-friendly Games", "Spacious Sitting Area"],
    reviews: [
      {
        name: "Sanjay Kumar",
        rating: 5,
        comment: "Perfect for our family of four. The kids loved the sitting area and the beds were super comfortable.",
        createdAt: new Date("2026-05-01")
      },
      {
        name: "Anjali Singh",
        rating: 4,
        comment: "Very clean and spacious. The service was fast and friendly.",
        createdAt: new Date("2026-05-04")
      }
    ]
  },
  {
    title: "The Royal Penthouse",
    price: 1200,
    description: "Our most exclusive accommodation. The penthouse covers the entire top floor, featuring a private infinity pool, a dedicated 24/7 personal butler, private elevator access, and panoramic 360-degree views of the city and coastline.",
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80"
    ],
    roomType: "Penthouse",
    availability: true,
    capacity: 6,
    amenities: ["Private Pool", "24/7 Personal Butler", "Panoramic City & Ocean Views", "Private Elevator Access", "Chef's Kitchen", "Grand Piano", "Luxury Marble Bathrooms"],
    reviews: [
      {
        name: "Vikram Malhotra",
        rating: 5,
        comment: "The pinnacle of luxury. Words cannot describe how beautiful the view and the private pool are. The butler service was top-tier.",
        createdAt: new Date("2026-04-28")
      },
      {
        name: "Ritu Mehta",
        rating: 5,
        comment: "Out of this world experience. Absolutely worth every penny for a special occasion.",
        createdAt: new Date("2026-05-02")
      }
    ]
  },
  {
    title: "Cozy Solo Standard",
    price: 100,
    description: "Perfect for solo travelers looking for comfort and privacy on a budget. A compact, intelligently designed room featuring a comfortable twin bed, a writing desk, and all essential amenities for a pleasant stay.",
    images: [
      "https://images.unsplash.com/photo-1568495248636-6432b97bd949?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1611891487122-2075b9627f2c?auto=format&fit=crop&w=800&q=80"
    ],
    roomType: "Standard",
    availability: true,
    capacity: 1,
    amenities: ["Free High-speed Wi-Fi", "Twin Bed", "Air Conditioning", "HD TV", "Coffee/Tea Maker", "Modern Bathroom"],
    reviews: [
      {
        name: "Amit Roy",
        rating: 4,
        comment: "Excellent value for money. Very clean, quiet, and comfortable for a solo traveler.",
        createdAt: new Date("2026-05-18")
      }
    ]
  }
];

const seedRooms = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    
    await Room.deleteMany({});
    console.log('Cleared existing rooms');
    
    await Room.insertMany(dummyRooms);
    console.log('Dummy rooms seeded successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error with seeding data:', error);
    process.exit(1);
  }
};

seedRooms();
