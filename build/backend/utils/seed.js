require('dotenv').config();
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Itinerary = require('../models/Itinerary');
const Seo = require('../models/Seo');
const { generateUniqueSlug } = require('./slugify');

const run = async () => {
  await connectDB();

  // ── Admin user ──
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@tajmahaljourneys.com').toLowerCase();
  let admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    admin = await Admin.create({
      name: process.env.ADMIN_NAME || 'Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'superadmin',
    });
    console.log(`✅ Admin created -> email: ${adminEmail} / password: ${process.env.ADMIN_PASSWORD || 'Admin@12345'}`);
  } else {
    console.log('ℹ️  Admin already exists, skipping.');
  }

  // ── Default SEO docs ──
  const pages = ['home', 'category-page', 'itinerary-page', 'global'];
  for (const page of pages) {
    const exists = await Seo.findOne({ page });
    if (!exists) {
      await Seo.create({
        page,
        title: 'Taj Mahal Journeys | Premium Agra Tours & Travel Packages',
        description:
          'Book unforgettable Taj Mahal tours, sunrise visits and Golden Triangle packages with Taj Mahal Journeys — premium private tours across Agra, Delhi & Jaipur.',
        keywords: 'Taj Mahal tour, Agra tour packages, Golden Triangle tour, Taj Mahal sunrise tour',
      });
    }
  }
  console.log('✅ Default SEO entries ready.');

  // ── Categories ──
  const categoriesData = [
    {
      name: 'Private Car Tours',
      description: 'Comfortable private AC vehicle tours from Delhi to Agra.',
      image: '/images/herobanner.jpg',
      order: 1,
    },
    {
      name: 'Sunrise Tours',
      description: 'Witness the Taj Mahal glow gold at first light.',
      image: '/images/sunrisetourpackage.jpg',
      order: 2,
    },
    {
      name: 'Golden Triangle',
      description: 'Delhi, Agra & Jaipur in one unforgettable circuit.',
      image: '/images/tajmahal1.jpg',
      order: 3,
    },
    {
      name: 'Train Tours',
      description: 'Travel in style aboard the Gatimaan Express.',
      image: '/images/tahjmahal2.jpg',
      order: 4,
    },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    let existing = await Category.findOne({ name: cat.name });
    if (!existing) {
      const slug = await generateUniqueSlug(Category, cat.name);
      existing = await Category.create({ ...cat, slug });
      console.log(`✅ Category created: ${cat.name}`);
    }
    categories[cat.name] = existing;
  }

  // ── Sample Itinerary ──
  const sampleTitle = 'Same Day Taj Mahal Tour from Delhi';
  let sample = await Itinerary.findOne({ title: sampleTitle });
  if (!sample) {
    const slug = await generateUniqueSlug(Itinerary, sampleTitle);
    sample = await Itinerary.create({
      title: sampleTitle,
      slug,
      category: categories['Private Car Tours']._id,
      cardImage: '/images/herobanner.jpg',
      badge: 'Best Seller',
      categoryLabel: 'Private Car • From Delhi',
      shortDescription: 'A perfectly planned same-day journey to Agra to witness the Taj Mahal up close.',
      price: 49,
      duration: '12 Hours',
      rating: 4.9,
      reviewCount: 297,
      galleryImages: [
        '/images/tajmahal1.jpg',
        '/images/tahjmahal2.jpg',
        '/images/itmaduddaula.jpg',
        '/images/sunrisetourpackage.jpg',
      ],
      aboutTitle: 'Experience the Heart of India',
      aboutParagraphs: [
        "Experience the timeless beauty of the Taj Mahal on a perfectly planned same-day journey to Agra. Travel comfortably from Delhi in a private air-conditioned vehicle and witness one of the world's most celebrated monuments up close.",
        "Our expertly curated itinerary combines convenience, comfort, and cultural discovery in a single day, with a professional local guide and seamless sightseeing arrangements.",
      ],
      overview: [
        { icon: 'fas fa-clock', label: 'Duration', value: '12 Hours' },
        { icon: 'fas fa-map-location-dot', label: 'Destination', value: 'Agra' },
        { icon: 'fas fa-car', label: 'Transport', value: 'Private AC Vehicle' },
        { icon: 'fas fa-utensils', label: 'Meals', value: 'Lunch Included' },
        { icon: 'fas fa-language', label: 'Guide', value: 'Expert English Guide' },
        { icon: 'fas fa-users', label: 'Group Size', value: 'Min 2 – Max 16' },
      ],
      highlights: [
        { title: 'Sunrise at the Taj Mahal', description: "Witness the world's most iconic monument glow pink-gold at dawn." },
        { title: 'Agra Fort', description: 'Explore the red sandstone grandeur of this UNESCO site.' },
        { title: 'Itmad-ud-Daulah', description: 'Visit the delicate "Baby Taj" mausoleum.' },
      ],
      dayPlan: [
        {
          dayLabel: 'Day 1',
          title: 'Delhi to Agra & Back',
          subtitle: 'Taj Mahal, Agra Fort & return',
          icon: 'fas fa-sun',
          description: 'Early morning pickup from Delhi, drive to Agra, guided sightseeing, lunch, and return to Delhi by evening.',
          points: ['Pickup from hotel/airport', 'Taj Mahal guided tour', 'Agra Fort visit', 'Lunch at local restaurant', 'Drop back in Delhi'],
        },
      ],
      inclusions: [
        'Private AC vehicle throughout',
        'Expert English-speaking guide',
        'All monument entrance fees',
        'Lunch at a multi-cuisine restaurant',
      ],
      exclusions: ['Personal expenses & tips', 'Camera fees at monuments', 'Travel insurance'],
      reviews: [
        { name: 'Sarah W.', rating: 5, text: 'Absolutely magical experience, our guide was fantastic!' },
        { name: 'Rahul M.', rating: 5, text: 'Smooth, well organized, highly recommend.' },
      ],
      featured: true,
      status: 'active',
      seoTitle: 'Same Day Taj Mahal Tour from Delhi | Taj Mahal Journeys',
      seoDescription: 'Book a same day private Taj Mahal tour from Delhi with expert guide, AC vehicle and lunch included.',
    });
    console.log('✅ Sample itinerary created.');
  }

  console.log('\n🎉 Seeding complete!');
  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Seed error:', err);
  process.exit(1);
});
