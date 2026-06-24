const Category = require('../models/Category');
const Itinerary = require('../models/Itinerary');
const { generateUniqueSlug } = require('../utils/slugify');

// @desc   Get all categories (public: only active unless ?all=true & authenticated use)
// @route  GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    else if (!req.query.all) filter.status = 'active';

    const categories = await Category.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ success: true, count: categories.length, categories });
  } catch (err) {
    next(err);
  }
};

// @desc   Get single category by slug or id
// @route  GET /api/categories/:idOrSlug
const getCategory = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const category = await Category.findOne({
      $or: [{ slug: idOrSlug }, { _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null }],
    });

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    res.json({ success: true, category });
  } catch (err) {
    next(err);
  }
};

// @desc   Create category
// @route  POST /api/categories
const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const slug = req.body.slug
      ? await generateUniqueSlug(Category, req.body.slug)
      : await generateUniqueSlug(Category, name);

    const category = await Category.create({ ...req.body, slug });
    res.status(201).json({ success: true, message: 'Category created successfully.', category });
  } catch (err) {
    next(err);
  }
};

// @desc   Update category
// @route  PUT /api/categories/:id
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    const updates = { ...req.body };

    if (req.body.slug && req.body.slug !== category.slug) {
      updates.slug = await generateUniqueSlug(Category, req.body.slug, category._id);
    } else if (req.body.name && req.body.name !== category.name && !req.body.slug) {
      // keep slug stable unless explicitly changed; do nothing
    }

    Object.assign(category, updates);
    await category.save();

    res.json({ success: true, message: 'Category updated successfully.', category });
  } catch (err) {
    next(err);
  }
};

// @desc   Delete category
// @route  DELETE /api/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    const itineraryCount = await Itinerary.countDocuments({ category: category._id });
    if (itineraryCount > 0 && req.query.force !== 'true') {
      return res.status(400).json({
        success: false,
        message: `This category has ${itineraryCount} itinerary(ies) linked to it. Delete or reassign them first, or pass ?force=true to delete anyway (itineraries will be uncategorized).`,
      });
    }

    if (itineraryCount > 0 && req.query.force === 'true') {
      await Itinerary.updateMany({ category: category._id }, { $unset: { category: '' } });
    }

    await category.deleteOne();
    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
