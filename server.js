import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8082;

// Demo data
let PRODUCTS = [
  {
    id: 'green-saree',
    name: 'Emerald Green Saree',
    category: 'Indian Wear',
    price: 5999,
    image: '/images/products/indian-2.jpg',
    description: 'Flowy chiffon saree paired with a modern blouse.'
  },
  {
    id: 'powder-blue',
    name: 'Powder Blue Embroidered Gown', 
    category: 'Indo-Western',
    price: 6499,
    image: '/images/products/indo-1.jpg',
    description: 'Intricately embroidered gown with matching vest.'
  }
];

let ORDERS = [];
const DEMO_ADMIN = { 
  email: 'admin@labelbykavita.com', 
  password: '123456', 
  token: 'demo-admin-token' 
};

// Middleware
app.use(cors());
app.use(express.json());
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));

// Routes
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Label by Kavita API is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/products', (req, res) => {
  res.json(PRODUCTS);
});

// Admin login
app.post('/admin/login', (req, res) => {
  const { email, password } = req.body;
  if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
    res.json({ 
      token: DEMO_ADMIN.token,
      user: { email: DEMO_ADMIN.email }
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 Server running on http://localhost:' + PORT);
});
