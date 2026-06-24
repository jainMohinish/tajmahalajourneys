// ===== Itinerary Detail Page — Dynamic Content Loader =====
document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');

  if (!slug) { TMJ.applySeo('itinerary-page'); return; }

  const res = await TMJ.get(`/itineraries/${slug}`);
  if (!res.success || !res.itinerary) { TMJ.applySeo('itinerary-page'); return; }

  const itin = res.itinerary;

  // SEO
  if (itin.seoTitle) document.title = itin.seoTitle;
  const setMeta = (name, val) => {
    if (!val) return;
    let el = document.querySelector(`meta[name="${name}"]`);
    if (!el) { el = document.createElement('meta'); el.name = name; document.head.appendChild(el); }
    el.content = val;
  };
  setMeta('description', itin.seoDescription);
  setMeta('keywords', itin.seoKeywords);

  // Hero Title & Rating
  const nameEl = document.querySelector('.itin-hero-name');
  if (nameEl) nameEl.textContent = itin.title;

  const ratingEl = document.querySelector('.itin-hero-rating-val');
  if (ratingEl) ratingEl.textContent = itin.rating || 4.9;

  const revEl = document.querySelector('.itin-hero-rev-count');
  if (revEl) revEl.textContent = `${itin.reviewCount || 0} reviews`;

  // Gallery Images
  if (itin.galleryImages && itin.galleryImages.length) {
    const mainImg = document.querySelector('.itin-photo-main img');
    if (mainImg) mainImg.src = itin.galleryImages[0];
    const thumbs = document.querySelectorAll('.itin-photo-thumb img');
    thumbs.forEach((img, i) => {
      if (itin.galleryImages[i + 1]) img.src = itin.galleryImages[i + 1];
    });
  }

  // About Section — dono about-body update karo
  const aboutTitles = document.querySelectorAll('.itin-section-title');
  aboutTitles.forEach(el => {
    if (el.textContent.includes('Experience') || el.textContent.includes('Heart')) {
      el.textContent = itin.aboutTitle || 'Experience the Heart of India';
    }
  });

  if (itin.aboutParagraphs && itin.aboutParagraphs.length) {
    const parasHTML = itin.aboutParagraphs.map(p => `<p class="about-text">${p}</p>`).join('');
    document.querySelectorAll('.about-body').forEach(body => {
      const stats = body.querySelector('.about-stats');
      body.innerHTML = parasHTML;
      if (stats) body.appendChild(stats);
    });
  }

  // Overview Grid — About This Activity
  if (itin.overview && itin.overview.length) {
    const overviewGrid = document.querySelector('.overview-grid');
    if (overviewGrid) {
      overviewGrid.innerHTML = itin.overview.map(o => `
        <div class="ov-item">
          <div class="ov-icon"><i class="${o.icon || 'fas fa-circle-info'}"></i></div>
          <div>
            <div class="ov-label">${o.label}</div>
            <div class="ov-val">${o.value}</div>
          </div>
        </div>`).join('');
    }
  }

  // Highlights
  if (itin.highlights && itin.highlights.length) {
    const hlList = document.querySelector('.highlights-list');
    if (hlList) {
      hlList.innerHTML = itin.highlights.map((h, i) => `
        <div class="hl-item">
          <div class="hl-num">${String(i + 1).padStart(2, '0')}</div>
          <div class="hl-text">
            <strong>${h.title}</strong>
            <span>${h.description || ''}</span>
          </div>
        </div>`).join('');
    }
  }

  // Day-by-Day Plan
  if (itin.dayPlan && itin.dayPlan.length) {
    const dayItems = document.querySelector('.day-items');
    if (dayItems) {
      dayItems.innerHTML = itin.dayPlan.map(d => `
        <div class="day-item">
          <div class="day-dot"><i class="${d.icon || 'fas fa-route'}"></i></div>
          <div class="day-header">
            <div class="day-title-grp">
              <span class="day-eyebrow">${d.dayLabel}</span>
              <strong>${d.title}</strong>
              ${d.subtitle ? `<span class="day-sub">${d.subtitle}</span>` : ''}
            </div>
          </div>
          <div class="day-content-inner">
            ${d.description ? `<p>${d.description}</p>` : ''}
            ${d.points && d.points.length
          ? `<ul>${d.points.map(p => `<li>${p}</li>`).join('')}</ul>`
          : ''}
          </div>
        </div>`).join('');
    }
  }

  // Inclusions & Exclusions
  const inexLists = document.querySelectorAll('.inex-list');
  if (inexLists.length >= 2) {
    if (itin.inclusions && itin.inclusions.length) {
      inexLists[0].innerHTML = itin.inclusions.map(item =>
        `<li><i class="fas fa-check inc-icon"></i> ${item}</li>`
      ).join('');
    }
    if (itin.exclusions && itin.exclusions.length) {
      inexLists[1].innerHTML = itin.exclusions.map(item =>
        `<li><i class="fas fa-xmark exc-icon"></i> ${item}</li>`
      ).join('');
    }
  }

  // Reviews
  if (itin.reviews && itin.reviews.length) {
    const reviewTrack = document.querySelector('.reviews-track');
    if (reviewTrack) {
      reviewTrack.innerHTML = itin.reviews.map(r => `
        <div class="review-card">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
            ${r.avatar
          ? `<img src="${r.avatar}" style="width:42px;height:42px;border-radius:50%;object-fit:cover">`
          : `<div style="width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#c9a24b,#e7c97a);display:flex;align-items:center;justify-content:center;font-weight:700;color:#161a2c">${r.name[0]}</div>`}
            <div>
              <strong style="display:block;font-size:14px">${r.name}</strong>
              <span style="color:#c9a24b">${'★'.repeat(r.rating || 5)}</span>
            </div>
          </div>
          <p class="review-text">${r.text || ''}</p>
        </div>`).join('');
    }
  }

  // Booking Price
  const priceEl = document.querySelector('.booking-price');
  if (priceEl) {
    const cur = itin.currency || '₹';
    const displayPrice = (itin.discountPrice && itin.discountPrice < itin.price)
      ? itin.discountPrice : itin.price;
    priceEl.textContent = `${cur}${displayPrice}`;
  }

  const oldPriceEl = document.querySelector('.booking-old');
  if (oldPriceEl) {
    if (itin.discountPrice && itin.discountPrice < itin.price) {
      oldPriceEl.style.display = '';
      oldPriceEl.textContent = `${itin.currency || '₹'}${itin.price}`;
    } else {
      oldPriceEl.style.display = 'none';
    }
  }
});