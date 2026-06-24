const mongoose = require('mongoose');

const overviewItemSchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'fa-solid fa-circle-info' },
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const dayPlanSchema = new mongoose.Schema(
  {
    dayLabel: { type: String, required: true }, // e.g. "Day 1"
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    icon: { type: String, default: 'fa-solid fa-route' },
    description: { type: String, default: '' },
    points: [{ type: String }],
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    avatar: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    text: { type: String, default: '' },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },

    // Card / listing
    cardImage: { type: String, default: '' },
    badge: { type: String, default: '' }, // Best Seller / Popular / Top Pick
    categoryLabel: { type: String, default: '' }, // small text shown on card e.g. "Private Car • From Delhi"
    shortDescription: { type: String, default: '' },

    // Pricing & meta
    price: { type: Number, required: true, default: 0 },
    discountPrice: { type: Number },
    currency: { type: String, default: '$' },
    duration: { type: String, default: '' }, // "7 Days / 6 Nights"
    rating: { type: Number, min: 0, max: 5, default: 4.9 },
    reviewCount: { type: Number, default: 0 },

    // Hero / gallery
    galleryImages: [{ type: String }],

    // About section
    aboutTitle: { type: String, default: 'Experience the Heart of India' },
    aboutParagraphs: [{ type: String }],

    // Overview stats grid
    overview: [overviewItemSchema],

    // Highlights
    highlights: [highlightSchema],

    // Day by day plan
    dayPlan: [dayPlanSchema],

    // Inclusions / Exclusions
    inclusions: [{ type: String }],
    exclusions: [{ type: String }],

    // Reviews
    reviews: [reviewSchema],

    // Flags
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'inactive', 'draft'], default: 'active' },

    // SEO
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    seoKeywords: { type: String, default: '' },
    ogImage: { type: String, default: '' },
  },
  { timestamps: true }
);

itinerarySchema.index({ title: 'text', shortDescription: 'text' });

module.exports = mongoose.model('Itinerary', itinerarySchema);
