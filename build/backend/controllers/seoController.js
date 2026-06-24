const Seo = require('../models/Seo');

const DEFAULT_PAGES = ['home', 'category-page', 'itinerary-page', 'global'];

// @desc   Get SEO for all pages
// @route  GET /api/seo
const getAllSeo = async (req, res, next) => {
  try {
    const docs = await Seo.find({});
    res.json({ success: true, seo: docs });
  } catch (err) {
    next(err);
  }
};

// @desc   Get SEO for a single page (creates default if missing)
// @route  GET /api/seo/:page
const getSeo = async (req, res, next) => {
  try {
    const { page } = req.params;
    if (!DEFAULT_PAGES.includes(page)) {
      return res.status(400).json({ success: false, message: 'Invalid page key.' });
    }
    let doc = await Seo.findOne({ page });
    if (!doc) {
      doc = await Seo.create({ page });
    }
    res.json({ success: true, seo: doc });
  } catch (err) {
    next(err);
  }
};

// @desc   Upsert SEO for a page
// @route  PUT /api/seo/:page
const updateSeo = async (req, res, next) => {
  try {
    const { page } = req.params;
    if (!DEFAULT_PAGES.includes(page)) {
      return res.status(400).json({ success: false, message: 'Invalid page key.' });
    }

    const doc = await Seo.findOneAndUpdate(
      { page },
      { ...req.body, page },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, message: 'SEO settings updated successfully.', seo: doc });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllSeo, getSeo, updateSeo };
