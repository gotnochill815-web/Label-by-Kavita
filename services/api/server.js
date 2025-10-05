import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8081;

// Demo data
let PRODUCTS = [
  {
    id: "green-saree",
    name: "Emerald Green Saree",
    category: "Indian Wear",
    price: 5999,
    image: "/images/products/indian-2.jpg",
    description: "Flowy chiffon saree paired with a modern blouse."
  },
  {
    id: "powder-blue",
    name: "Powder Blue Embroidered Gown",
    category: "Indo-Western",
    price: 6499,
    image: "/images/products/indo-1.jpg",
    description: "Intricately embroidered gown with matching vest."
  },
  {
    id: "royal-blue",
    name: "Royal Blue Evening Dress",
    category: "Western Wear",
    price: 4999,
    image: "/images/products/western-3.jpg",
    description: "Elegant A-line satin dress for evening gatherings."
  }
];

let ORDERS = [];
const DEMO_ADMIN = { 
  email: "admin@labelbykavita.com", 
  password: "123456", 
  token: "demo-admin-token" 
};

// Middleware
app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "public", "images")));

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

// Admin middleware
const adminAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token === DEMO_ADMIN.token) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized' });
  }
};

// Admin routes
app.post('/admin/products', adminAuth, (req, res) => {
  const { name, category, price, image, description } = req.body;
  
  if (!name) {
    return res.status(400).json({ message: 'Product name is required' });
  }
  
  const id = name.toLowerCase().replace(/\s+/g, '-');
  const newProduct = {
    id,
    name,
    category: category || 'Uncategorized',
    price: price || 0,
    image: image || '/images/placeholder.jpg',
    description: description || ''
  };
  
  PRODUCTS.push(newProduct);
  res.status(201).json(newProduct);
});

app.get('/admin/products', adminAuth, (req, res) => {
  res.json(PRODUCTS);
});

app.delete('/admin/products/:id', adminAuth, (req, res) => {
  const { id } = req.params;
  const initialLength = PRODUCTS.length;
  PRODUCTS = PRODUCTS.filter(product => product.id !== id);
  
  if (PRODUCTS.length < initialLength) {
    res.json({ message: 'Product deleted successfully' });
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

// Orders
app.post('/orders', (req, res) => {
  const order = {
    id: `ord_${Date.now()}`,
    ...req.body,
    createdAt: new Date().toISOString(),
    status: 'pending'
  };
  ORDERS.push(order);
  res.status(201).json({ 
    success: true, 
    orderId: order.id,
    message: 'Order placed successfully'
  });
});

app.get('/orders', adminAuth, (req, res) => {
  res.json(ORDERS);
});

// File upload setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, 'public', 'images', 'uploads');
    // Create directory if it doesn't exist
    fs.mkdir(uploadPath, { recursive: true }).then(() => {
      cb(null, uploadPath);
    }).catch(err => {
      cb(err, uploadPath);
    });
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, uniqueName + ext);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

app.post('/admin/upload', adminAuth, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const imageUrl = `/images/uploads/${req.file.filename}`;
    res.json({ 
      url: imageUrl,
      message: 'File uploaded successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'File upload failed' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    message: 'Route not found',
    path: req.path
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Label by Kavita API running on http://localhost:${PORT}`);
  console.log(`📁 Serving static files from: ${path.join(__dirname, 'public', 'images')}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  console.log(`🛍️  Products: http://localhost:${PORT}/products`);
});