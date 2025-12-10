import express from 'express';
import cors from 'cors';
import Replicate from 'replicate';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Replicate client
const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Paltar kataloqu
const clothesDatabase = [
  {
    id: 1,
    name: "Classic Black Blazer",
    type: "jacket",
    brand: "Amazon Essentials",
    price: 45.99,
    currency: "USD",
    image: "https://m.media-amazon.com/images/I/71lD4SZTEHL._AC_UX569_.jpg",
    affiliate_link: "https://amazon.com/dp/B07VWXQX6P",
    description: "Professional classic blazer for women"
  },
  {
    id: 2,
    name: "White Cotton Shirt",
    type: "shirt",
    brand: "Calvin Klein",
    price: 39.99,
    currency: "USD",
    image: "https://m.media-amazon.com/images/I/71Z8ZxCj5HL._AC_UX569_.jpg",
    affiliate_link: "https://amazon.com/dp/B07XYZ123",
    description: "Premium cotton shirt"
  },
  {
    id: 3,
    name: "Blue Denim Jacket",
    type: "jacket",
    brand: "Levi's",
    price: 69.99,
    currency: "USD",
    image: "https://m.media-amazon.com/images/I/81KPoLl+JEL._AC_UX569_.jpg",
    affiliate_link: "https://amazon.com/dp/B08ABC456",
    description: "Classic denim jacket"
  },
  {
    id: 4,
    name: "Red Cocktail Dress",
    type: "dress",
    brand: "ZESICA",
    price: 34.99,
    currency: "USD",
    image: "https://m.media-amazon.com/images/I/61hUKe2bWJL._AC_UY741_.jpg",
    affiliate_link: "https://amazon.com/dp/B09DEF789",
    description: "Short cocktail dress"
  },
  {
    id: 5,
    name: "Black Knit Sweater",
    type: "sweater",
    brand: "Amazon Essentials",
    price: 29.99,
    currency: "USD",
    image: "https://m.media-amazon.com/images/I/81JvzL8pLSL._AC_UX569_.jpg",
    affiliate_link: "https://amazon.com/dp/B0AGHJ234",
    description: "Soft winter sweater"
  },
  {
    id: 6,
    name: "Gray Hoodie",
    type: "hoodie",
    brand: "Hanes",
    price: 24.99,
    currency: "USD",
    image: "https://m.media-amazon.com/images/I/71qV4NJLB8L._AC_UX569_.jpg",
    affiliate_link: "https://amazon.com/dp/B0BKLMN567",
    description: "Comfortable casual hoodie"
  }
];

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'Server işləyir! 🚀' });
});

// Paltar kataloqu endpoint
app.get('/api/clothes', (req, res) => {
  res.json({
    success: true,
    clothes: clothesDatabase
  });
});

// Paltar növünə görə filtr
app.get('/api/clothes/:type', (req, res) => {
  const { type } = req.params;
  const filtered = clothesDatabase.filter(item => item.type === type);
  res.json({
    success: true,
    clothes: filtered
  });
});

// Virtual Try-On endpoint
app.post('/api/tryon', async (req, res) => {
  try {
    const { image, clothesType } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'Şəkil lazımdır' });
    }

    console.log('🎨 AI işləyir...');

    // Replicate virtual try-on model
    const output = await replicate.run(
      "viktorfa/oot_diffusion:3c1cf0e00a77260f3c0d9453a42de2874c34cacd2188d62e6c7c2f1a9f1b30db",
      {
        input: {
          seed: 42,
          steps: 50,
          category: "upper_body", // upper_body, lower_body, dresses
          force_dc: false,
          garm_img: image,
          human_img: image,
          mask_only: false,
          garment_des: `A ${clothesType}, high quality, professional`
        }
      }
    );

    console.log('✅ Nəticə hazırdır!');

    res.json({
      success: true,
      result: output
    });

  } catch (error) {
    console.error('❌ Xəta:', error);
    res.status(500).json({
      error: 'Server xətası',
      message: error.message
    });
  }
});

// Server başlat
app.listen(PORT, () => {
  console.log(`
🚀 Server işə düşdü!
📍 URL: http://localhost:${PORT}
🔑 API Key: ${process.env.REPLICATE_API_TOKEN ? '✅ Tapıldı' : '❌ Yoxdur'}
  `);
});