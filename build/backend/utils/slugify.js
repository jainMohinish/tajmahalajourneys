const slugify = require('slugify');
const mongoose = require('mongoose');

/**
 * Generate a unique slug for a given model based on the base text.
 * Appends -2, -3, etc. if a collision is found.
 */
async function generateUniqueSlug(Model, text, excludeId) {
  const base = slugify(text, { lower: true, strict: true, trim: true });
  let slug = base;
  let counter = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Model.findOne(query);
    if (!existing) return slug;
    slug = `${base}-${counter}`;
    counter += 1;
  }
}

module.exports = { generateUniqueSlug };
