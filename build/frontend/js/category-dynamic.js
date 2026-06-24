// ===== Category Page Dynamic Content =====
document.addEventListener('DOMContentLoaded', async () => {
  TMJ.applySeo('category-page');

  const params = new URLSearchParams(window.location.search);
  const categorySlug = params.get('category');

  let categoryId = '';
  if (categorySlug) {
    const catRes = await TMJ.get(`/categories/${categorySlug}`);
    if (catRes.success && catRes.category) {
      categoryId = catRes.category._id;
      const headingTitle = document.querySelector('.tour-heading h2');
      const headingPara = document.querySelector('.tour-heading p');
      if (headingTitle) headingTitle.textContent = catRes.category.name;
      if (headingPara && catRes.category.description) headingPara.textContent = catRes.category.description;
    }
  }

  const query = categoryId ? `?category=${categoryId}&limit=24` : '?limit=24';
  const res = await TMJ.get(`/itineraries${query}`);

  const grid = document.querySelector('.tour-grid');
  if (grid) {
    if (res.success && res.itineraries && res.itineraries.length) {
      grid.innerHTML = res.itineraries.map((itin) => TMJ.tourItemCard(itin)).join('');
    } else {
      grid.innerHTML = `<p style="padding:40px;text-align:center;width:100%;">No tours found in this category yet.</p>`;
    }
  }
});
