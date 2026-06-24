const Itinerary = require('../models/Itinerary');
const { generateUniqueSlug } = require('../utils/slugify');

// @desc   Get all itineraries with filters, search, pagination
// @route  GET /api/itineraries
const getItineraries = async (req, res, next) => {
  try {
    const { category, featured, search, status, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (featured) filter.featured = featured === 'true';
    if (status) filter.status = status;
    else if (!req.query.all) filter.status = 'active';

    if (search) {
      filter.$text = { $search: search };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [itineraries, total] = await Promise.all([
      Itinerary.find(filter)
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Itinerary.countDocuments(filter),
    ]);

    res.json({
      success: true,
      count: itineraries.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      itineraries,
    });
  } catch (err) {
    next(err);
  }
};

// @desc   Get single itinerary by slug or id
// @route  GET /api/itineraries/:idOrSlug
const getItinerary = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);

    const itinerary = await Itinerary.findOne({
      $or: [{ slug: idOrSlug }, ...(isObjectId ? [{ _id: idOrSlug }] : [])],
    }).populate('category', 'name slug');

    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found.' });
    }

    res.json({ success: true, itinerary });
  } catch (err) {
    next(err);
  }
};

// @desc   Create itinerary
// @route  POST /api/itineraries
const createItinerary = async (req, res, next) => {
  try {
    const { title, category, price } = req.body;
    if (!title || !category) {
      return res.status(400).json({ success: false, message: 'Title and category are required.' });
    }
    if (price === undefined || price === null || price === '') {
      return res.status(400).json({ success: false, message: 'Price is required.' });
    }

    const slug = req.body.slug
      ? await generateUniqueSlug(Itinerary, req.body.slug)
      : await generateUniqueSlug(Itinerary, title);

    const itinerary = await Itinerary.create({ ...req.body, slug });
    await itinerary.populate('category', 'name slug');

    res.status(201).json({ success: true, message: 'Itinerary created successfully.', itinerary });
  } catch (err) {
    next(err);
  }
};

// @desc   Update itinerary
// @route  PUT /api/itineraries/:id
const updateItinerary = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findById(req.params.id);
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found.' });
    }

    const updates = { ...req.body };
    if (req.body.slug && req.body.slug !== itinerary.slug) {
      updates.slug = await generateUniqueSlug(Itinerary, req.body.slug, itinerary._id);
    }

    Object.assign(itinerary, updates);
    await itinerary.save();
    await itinerary.populate('category', 'name slug');

    res.json({ success: true, message: 'Itinerary updated successfully.', itinerary });
  } catch (err) {
    next(err);
  }
};

// @desc   Delete itinerary
// @route  DELETE /api/itineraries/:id
const deleteItinerary = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findById(req.params.id);
    if (!itinerary) {
      return res.status(404).json({ success: false, message: 'Itinerary not found.' });
    }
    await itinerary.deleteOne();
    res.json({ success: true, message: 'Itinerary deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// @desc   Dashboard stats
// @route  GET /api/itineraries/stats/summary
const getStats = async (req, res, next) => {
  try {
    const Category = require('../models/Category');
    const [totalItineraries, activeItineraries, totalCategories, featuredCount] = await Promise.all([
      Itinerary.countDocuments({}),
      Itinerary.countDocuments({ status: 'active' }),
      Category.countDocuments({}),
      Itinerary.countDocuments({ featured: true }),
    ]);

    const recent = await Itinerary.find({}).sort({ createdAt: -1 }).limit(5).populate('category', 'name');

    res.json({
      success: true,
      stats: { totalItineraries, activeItineraries, totalCategories, featuredCount },
      recent,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getItineraries,
  getItinerary,
  createItinerary,
  updateItinerary,
  deleteItinerary,
  getStats,
};
