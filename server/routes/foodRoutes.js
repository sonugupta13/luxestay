const express = require('express');
const router = express.Router();
const Food = require('../models/Food');
const FoodOrder = require('../models/FoodOrder');
const { protect, admin } = require('../middleware/authMiddleware');

// ==========================================
// FOOD MENU ROUTING
// ==========================================

// @desc    Get all food menu items
// @route   GET /api/food
// @access  Public
router.get('/', async (req, res) => {
  try {
    let foodItems = await Food.find().sort({ category: 1, name: 1 });
    
    // Seed default items if db is empty
    if (foodItems.length === 0) {
      const defaultFoods = [
        {
          name: "Crispy Paneer Tikka",
          description: "Marinated cottage cheese cubes grilled to perfection with onions and bell peppers.",
          price: 12,
          category: "Starters",
          isVeg: true,
          image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80"
        },
        {
          name: "Creamy Tomato Soup",
          description: "Rich and smooth roasted tomato soup served with crispy buttered croutons.",
          price: 8,
          category: "Starters",
          isVeg: true,
          image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
        },
        {
          name: "Classic Butter Chicken",
          description: "Tender chicken pieces cooked in a rich, buttery, and mildly spiced tomato sauce.",
          price: 18,
          category: "Mains",
          isVeg: false,
          image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80"
        },
        {
          name: "Mughlai Shahi Paneer",
          description: "Cottage cheese cubes simmered in a premium rich cashew and onion gravy with spices.",
          price: 16,
          category: "Mains",
          isVeg: true,
          image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80"
        },
        {
          name: "Warm Chocolate Lava Cake",
          description: "Decadent chocolate cake with a rich molten chocolate center, served warm.",
          price: 9,
          category: "Desserts",
          isVeg: true,
          image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80"
        },
        {
          name: "Fresh Mint Mojito",
          description: "Refreshing beverage made with lime juice, fresh mint leaves, sugar syrup, and soda.",
          price: 6,
          category: "Beverages",
          isVeg: true,
          image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80"
        }
      ];
      await Food.insertMany(defaultFoods);
      foodItems = await Food.find().sort({ category: 1, name: 1 });
    }
    
    // For public GET, filter inStock: true
    const inStockItems = foodItems.filter(item => item.inStock);
    res.json(inStockItems);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve food menu items' });
  }
});

// @desc    Get all food items including out of stock (Admin use)
// @route   GET /api/food/all
// @access  Private/Admin
router.get('/all', protect, admin, async (req, res) => {
  try {
    const foodItems = await Food.find().sort({ category: 1, name: 1 });
    res.json(foodItems);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve all food menu items' });
  }
});

// @desc    Create a new food menu item
// @route   POST /api/food
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  const { name, description, price, category, isVeg, inStock, image } = req.body;

  if (!name || !description || !price || !category) {
    return res.status(400).json({ message: 'Required fields: name, description, price, category' });
  }

  try {
    const food = new Food({
      name,
      description,
      price,
      category,
      isVeg: isVeg !== undefined ? isVeg : true,
      inStock: inStock !== undefined ? inStock : true,
      image: image || ""
    });

    const savedFood = await food.save();
    res.status(201).json(savedFood);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create food menu item' });
  }
});

// @desc    Update a food menu item
// @route   PUT /api/food/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    const { name, description, price, category, isVeg, inStock, image } = req.body;

    food.name = name || food.name;
    food.description = description || food.description;
    food.price = price !== undefined ? price : food.price;
    food.category = category || food.category;
    food.isVeg = isVeg !== undefined ? isVeg : food.isVeg;
    food.inStock = inStock !== undefined ? inStock : food.inStock;
    food.image = image !== undefined ? image : food.image;

    const updatedFood = await food.save();
    res.json(updatedFood);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update food menu item' });
  }
});

// @desc    Delete a food menu item
// @route   DELETE /api/food/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    await food.deleteOne();
    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete food menu item' });
  }
});

// ==========================================
// FOOD ORDER ROUTING
// ==========================================

// @desc    Place a new food order
// @route   POST /api/food/orders
// @access  Private
router.post('/orders', protect, async (req, res) => {
  const { roomNumber, items, totalPrice } = req.body;

  if (!roomNumber || !items || items.length === 0 || !totalPrice) {
    return res.status(400).json({ message: 'Invalid order request parameters' });
  }

  try {
    const foodOrder = new FoodOrder({
      user: req.user._id,
      roomNumber,
      items,
      totalPrice
    });

    const savedOrder = await foodOrder.save();
    // Populate food info
    const populatedOrder = await FoodOrder.findById(savedOrder._id).populate('items.food');
    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit room service order' });
  }
});

// @desc    Get logged-in user's food orders
// @route   GET /api/food/orders/me
// @access  Private
router.get('/orders/me', protect, async (req, res) => {
  try {
    const orders = await FoodOrder.find({ user: req.user._id })
      .populate('items.food')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve food order history' });
  }
});

// @desc    Get all food orders (Admin use)
// @route   GET /api/food/orders
// @access  Private/Admin
router.get('/orders', protect, admin, async (req, res) => {
  try {
    const orders = await FoodOrder.find()
      .populate('user', 'name email')
      .populate('items.food')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve food orders list' });
  }
});

// @desc    Update a food order status
// @route   PUT /api/food/orders/:id
// @access  Private/Admin
router.put('/orders/:id', protect, admin, async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Order status parameter required' });
  }

  try {
    const order = await FoodOrder.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Food order not found' });
    }

    order.status = status;
    const updatedOrder = await order.save();
    
    // Populate details before sending response
    const populatedOrder = await FoodOrder.findById(updatedOrder._id)
      .populate('user', 'name email')
      .populate('items.food');
      
    res.json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update food order status' });
  }
});

// @desc    Delete a food order log
// @route   DELETE /api/food/orders/:id
// @access  Private/Admin
router.delete('/orders/:id', protect, admin, async (req, res) => {
  try {
    const order = await FoodOrder.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Food order not found' });
    }
    await order.deleteOne();
    res.json({ message: 'Food order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete food order' });
  }
});

// One-time update check for existing seeded items by name to ensure 100% working image URLs
Food.updateMany(
  { name: "Creamy Tomato Soup" },
  { $set: { image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80" } }
).catch(err => console.error("Failed to update soup image URL:", err));

Food.updateMany(
  { name: "Crispy Paneer Tikka" },
  { $set: { image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80" } }
).catch(err => console.error("Failed to update tikka image URL:", err));

Food.updateMany(
  { name: "Classic Butter Chicken" },
  { $set: { image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80" } }
).catch(err => console.error("Failed to update butter chicken image URL:", err));

module.exports = router;
