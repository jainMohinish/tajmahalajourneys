
// const TMJ_API_BASE = window.location.origin + '/api';

// const TMJ = {
//   async get(path) {
//     try {
//       const res = await fetch(`${TMJ_API_BASE}${path}`);
//       const data = await res.json();
//       return data;
//     } catch (err) {
//       console.error('TMJ API error:', err);
//       return { success: false, message: 'Network error' };
//     }
//   },

//   fmtPrice(itin) {
//     const cur = itin.currency || '$';
//     if (itin.discountPrice && itin.discountPrice > 0 && itin.discountPrice < itin.price) {
//       return `${cur}${itin.discountPrice}`;
//     }
//     return `${cur}${itin.price}`;
//   },

//   // Build a .tour-item card (matches existing markup/classes on index & category pages)
//   tourItemCard(itin) {
//     const img = itin.cardImage || '/images/herobanner.jpg';
//     const badge = itin.badge ? `<div class="tour-badge">${itin.badge}</div>` : '';
//     const catLabel = itin.categoryLabel || (itin.category && itin.category.name) || '';
//     return `
//       <div class="tour-item">
//         <div class="tour-image">
//           <img src="${img}" alt="${itin.title}">
//           ${badge}
//         </div>
//         <div class="tour-content">
//           <div class="tour-category">${catLabel}</div>
//           <h3>${itin.title}</h3>
//           <div class="tour-meta">
//             ⭐ ${itin.rating || 4.9} Rating
//             <span>•</span>
//             ⏱ ${itin.duration || ''}
//           </div>
//           <div class="tour-footer">
//             <div>
//               <small>Starting From</small>
//               <h4>${this.fmtPrice(itin)}</h4>
//             </div>
//             <a href="itinerary-page.html?slug=${itin.slug}" class="tour-btn">
//               Explore
//             </a>
//           </div>
//         </div>
//       </div>`;
//   },

//   // Build a .tour-card (used in the .tours-grid "Top Picks" section on homepage)
//   tourGridCard(itin) {
//     const img = itin.cardImage || '/images/herobanner.jpg';
//     const catLabel = itin.categoryLabel || (itin.category && itin.category.name) || '';
//     return `
//       <div class="tour-card">
//         <img src="${img}" alt="${itin.title}">
//         <div class="overlay">
//           <div class="badge">⭐ ${itin.badge || 'Top Pick'}</div>
//           <div class="content">
//             <div class="category">${catLabel}</div>
//             <div class="title">${itin.title}</div>
//             <div class="meta"><span>⭐ ${itin.rating || 4.9}</span><span>⏱ ${itin.duration || ''}</span></div>
//             <div class="bottom">
//               <div class="price">${this.fmtPrice(itin)}</div>
//               <a href="itinerary-page.html?slug=${itin.slug}" class="btn">Explore</a>
//             </div>
//           </div>
//         </div>
//       </div>`;
//   },

//   async applySeo(pageKey) {
//     const res = await this.get(`/seo/${pageKey}`);
//     if (!res.success || !res.seo) return;
//     const seo = res.seo;
//     if (seo.title) document.title = seo.title;

//     const setMeta = (name, content, prop) => {
//       if (!content) return;
//       let el = prop
//         ? document.querySelector(`meta[property="${name}"]`)
//         : document.querySelector(`meta[name="${name}"]`);
//       if (!el) {
//         el = document.createElement('meta');
//         if (prop) el.setAttribute('property', name);
//         else el.setAttribute('name', name);
//         document.head.appendChild(el);
//       }
//       el.setAttribute('content', content);
//     };

//     setMeta('description', seo.description);
//     setMeta('keywords', seo.keywords);
//     setMeta('og:title', seo.ogTitle || seo.title, true);
//     setMeta('og:description', seo.ogDescription || seo.description, true);
//     if (seo.ogImage) setMeta('og:image', seo.ogImage, true);

//     if (seo.canonicalUrl) {
//       let link = document.querySelector('link[rel="canonical"]');
//       if (!link) {
//         link = document.createElement('link');
//         link.setAttribute('rel', 'canonical');
//         document.head.appendChild(link);
//       }
//       link.setAttribute('href', seo.canonicalUrl);
//     }
//   },
// };


// ===== Taj Mahal Journeys — Public Site API Helper =====
// Auto-detects API base (same origin since backend serves the frontend too).
const TMJ_API_BASE = window.location.origin + '/api';

const TMJ = {
  async get(path) {
    try {
      const res = await fetch(`${TMJ_API_BASE}${path}`);
      const data = await res.json();
      return data;
    } catch (err) {
      console.error('TMJ API error:', err);
      return { success: false, message: 'Network error' };
    }
  },

  fmtPrice(itin) {
    const cur = itin.currency || '$';
    if (itin.discountPrice && itin.discountPrice > 0 && itin.discountPrice < itin.price) {
      return `${cur}${itin.discountPrice}`;
    }
    return `${cur}${itin.price}`;
  },

  // Build a .tour-item card (matches existing markup/classes on index & category pages)
  tourItemCard(itin) {
    const img = itin.cardImage || '/images/herobanner.jpg';
    const badge = itin.badge ? `<div class="tour-badge">${itin.badge}</div>` : '';
    const catLabel = itin.categoryLabel || (itin.category && itin.category.name) || '';
    return `
      <div class="tour-item">
        <div class="tour-image">
          <img src="${img}" alt="${itin.title}">
          ${badge}
        </div>
        <div class="tour-content">
          <div class="tour-category">${catLabel}</div>
          <h3>${itin.title}</h3>
          <div class="tour-meta">
            ⭐ ${itin.rating || 4.9} Rating
            <span>•</span>
            ⏱ ${itin.duration || ''}
          </div>
          <div class="tour-footer">
            <div>
              <small>Starting From</small>
              <h4>${this.fmtPrice(itin)}</h4>
            </div>
            <a href="itinerary-page.html?slug=${itin.slug}" class="tour-btn">
              Explore
            </a>
          </div>
        </div>
      </div>`;
  },

  // Build a .tour-card (used in the .tours-grid "Top Picks" section on homepage)
  tourGridCard(itin) {
    const img = itin.cardImage || '/images/herobanner.jpg';
    const catLabel = itin.categoryLabel || (itin.category && itin.category.name) || '';
    return `
      <div class="tour-card">
        <img src="${img}" alt="${itin.title}">
        <div class="overlay">
          <div class="badge">⭐ ${itin.badge || 'Top Pick'}</div>
          <div class="content">
            <div class="category">${catLabel}</div>
            <div class="title">${itin.title}</div>
            <div class="meta"><span>⭐ ${itin.rating || 4.9}</span><span>⏱ ${itin.duration || ''}</span></div>
            <div class="bottom">
              <div class="price">${this.fmtPrice(itin)}</div>
              <a href="itinerary-page.html?slug=${itin.slug}" class="btn">Explore</a>
            </div>
          </div>
        </div>
      </div>`;
  },

  async applySeo(pageKey) {
    const res = await this.get(`/seo/${pageKey}`);
    if (!res.success || !res.seo) return;
    const seo = res.seo;
    if (seo.title) document.title = seo.title;

    const setMeta = (name, content, prop) => {
      if (!content) return;
      let el = prop
        ? document.querySelector(`meta[property="${name}"]`)
        : document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        if (prop) el.setAttribute('property', name);
        else el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', seo.description);
    setMeta('keywords', seo.keywords);
    setMeta('og:title', seo.ogTitle || seo.title, true);
    setMeta('og:description', seo.ogDescription || seo.description, true);
    if (seo.ogImage) setMeta('og:image', seo.ogImage, true);

    if (seo.canonicalUrl) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', seo.canonicalUrl);
    }
  },
};

// ===== Dynamic Category Navbar Dropdown =====
async function loadNavCategories() {
  const res = await TMJ.get('/categories');
  if (!res.success || !res.categories || !res.categories.length) return;

  const cats = res.categories;

  // ── Desktop Dropdown ──────────────────────────────────────────
  const desktopMenu = document.getElementById('desktopCatMenu');
  if (desktopMenu) {
    desktopMenu.innerHTML = `
      <li><a href="category-page.html"><i class="fas fa-layer-group"></i> All Tours</a></li>
      <li><div class="dd-divider"></div></li>
      ${cats.map(c => `
        <li>
          <a href="category-page.html?category=${c.slug}">
            <i class="${c.icon || 'fas fa-map-location-dot'}"></i>
            ${c.name}
          </a>
        </li>`).join('')}`;
  }

  // ── Mobile Drawer ─────────────────────────────────────────────
  const mobileMenu = document.getElementById('mobileCatMenu');
  if (mobileMenu) {
    mobileMenu.innerHTML = cats.map(c => `
      <a href="category-page.html?category=${c.slug}" onclick="closeMenu ? closeMenu() : null">
        ${c.name}
      </a>`).join('');
  }
}

// Auto-load on every page
document.addEventListener('DOMContentLoaded', loadNavCategories);