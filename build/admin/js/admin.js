/* ============================================================
   TAJ MAHAL JOURNEYS — Admin Dashboard Main Script
   Views: Dashboard, Itineraries, Categories, SEO, Settings
   ============================================================ */

// ─── State ───────────────────────────────────────────────────
const S = {
  admin: null,
  categories: [],
  itineraries: [],
  currentView: 'dashboard',
};

// ─── Toast ───────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const box = document.getElementById('toastBox');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info';
  el.innerHTML = `<i class="fas ${icon}"></i><span>${msg}</span>`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ─── Confirm Modal ───────────────────────────────────────────
function confirm(msg, onYes) {
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.innerHTML = `
    <div class="modal modal-confirm">
      <div class="modal-head"><h3>Confirm Action</h3><button class="modal-close btn" onclick="this.closest('.modal-overlay').remove()"><i class="fas fa-xmark"></i></button></div>
      <div class="modal-body"><p style="font-size:14.5px;line-height:1.6;color:var(--ink)">${msg}</p></div>
      <div class="modal-foot">
        <button class="btn btn-outline" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        <button class="btn btn-danger" id="confirmYes"><i class="fas fa-trash"></i> Delete</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  document.getElementById('confirmYes').onclick = () => { ov.remove(); onYes(); };
}

// ─── Image Upload Helper ─────────────────────────────────────
async function handleImgUpload(file, imgEl, inputEl) {
  if (!file) return;
  imgEl.src = URL.createObjectURL(file);
  const res = await AAPI.uploadImage(file);
  if (res.success) { inputEl.value = res.url; toast('Image uploaded'); }
  else toast(res.message, 'error');
}

// ─── Slugify (client-side preview) ───────────────────────────
function slugify(str) {
  return str.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// ─── Navigation ──────────────────────────────────────────────
function navigate(view) {
  S.currentView = view;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  const titles = {
    dashboard: ['Dashboard', "Here's what's happening today."],
    itineraries: ['Itineraries', 'Add, edit and manage your tour packages.'],
    categories: ['Categories', 'Organise your tours into clear groups.'],
    seo: ['SEO Manager', 'Control search engine metadata for every page.'],
    settings: ['Account Settings', 'Update your profile and security.'],
  };
  document.getElementById('viewTitle').textContent = titles[view][0];
  document.getElementById('viewSubtitle').textContent = titles[view][1];
  const vc = document.getElementById('viewContainer');
  vc.innerHTML = '<div style="padding:40px;text-align:center"><i class="fas fa-circle-notch fa-spin" style="font-size:26px;color:var(--gold)"></i></div>';
  closeSidebar();
  views[view]();
}

// ─── Sidebar mobile ──────────────────────────────────────────
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('show');
}

// ═══════════════════════════════════════════════════════════════
// VIEW: DASHBOARD
// ═══════════════════════════════════════════════════════════════
async function viewDashboard() {
  const res = await AAPI.getStats();
  const st = res.stats || {};
  const recent = res.recent || [];

  document.getElementById('viewContainer').innerHTML = `
    <div class="stat-grid">
      <div class="stat-card c1"><div class="stat-icon"><i class="fas fa-map-location-dot"></i></div><div class="stat-num">${st.totalItineraries ?? 0}</div><div class="stat-label">Total Itineraries</div></div>
      <div class="stat-card c2"><div class="stat-icon"><i class="fas fa-circle-check"></i></div><div class="stat-num">${st.activeItineraries ?? 0}</div><div class="stat-label">Active / Live</div></div>
      <div class="stat-card c3"><div class="stat-icon"><i class="fas fa-layer-group"></i></div><div class="stat-num">${st.totalCategories ?? 0}</div><div class="stat-label">Categories</div></div>
      <div class="stat-card c4"><div class="stat-icon"><i class="fas fa-star"></i></div><div class="stat-num">${st.featuredCount ?? 0}</div><div class="stat-label">Featured Tours</div></div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div><h3>Recently Added Tours</h3><p>Latest itineraries created in your account</p></div>
        <button class="btn btn-primary" onclick="navigate('itineraries')"><i class="fas fa-plus"></i> Add Itinerary</button>
      </div>
      ${recent.length ? `
      <div class="data-grid">
        ${recent.map(it => `
        <div class="data-card">
          <div class="data-card-img" style="background-image:url('${it.cardImage || '/images/herobanner.jpg'}')">
            ${it.badge ? `<div class="data-card-badge">${it.badge}</div>` : ''}
            <div class="data-card-status status-${it.status}">${it.status}</div>
          </div>
          <div class="data-card-body">
            <div class="data-card-cat">${it.category?.name || 'Uncategorized'}</div>
            <div class="data-card-title">${it.title}</div>
            <div class="data-card-meta">
              <span>⭐ ${it.rating}</span><span>•</span>
              <span class="data-card-price">${it.currency || '$'}${it.price}</span>
            </div>
          </div>
          <div class="data-card-actions">
            <button class="btn btn-outline btn-sm" onclick="openItineraryModal('${it._id}')"><i class="fas fa-pen"></i> Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteItinerary('${it._id}','${it.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
          </div>
        </div>`).join('')}
      </div>` : `<div class="empty-state"><i class="fas fa-map-location-dot"></i><h4>No itineraries yet</h4><p>Add your first tour package to see it here.</p></div>`}
    </div>

    <div class="panel" style="background:linear-gradient(135deg,var(--night),var(--night-2));border:none;color:var(--ivory)">
      <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
        <div style="flex:1;min-width:200px">
          <h3 style="color:var(--gold-light);font-size:24px;margin-bottom:8px">Quick Actions</h3>
          <p style="color:rgba(255,255,255,.65);font-size:13px">Jump straight to the task you need.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-gold" onclick="navigate('itineraries');setTimeout(()=>openItineraryModal(),100)"><i class="fas fa-plus"></i> New Itinerary</button>
          <button class="btn btn-outline" style="color:black;border-color:rgba(255,255,255,.3)" onclick="navigate('categories');setTimeout(()=>openCategoryModal(),100)"><i class="fas fa-folder-plus"></i> New Category</button>
          <button class="btn btn-outline" style="color:black;border-color:rgba(255,255,255,.3)" onclick="navigate('seo')"><i class="fas fa-magnifying-glass-chart"></i> Manage SEO</button>
        </div>
      </div>
    </div>`;
}

// ═══════════════════════════════════════════════════════════════
// VIEW: ITINERARIES
// ═══════════════════════════════════════════════════════════════
async function viewItineraries() {
  const [itinRes, catRes] = await Promise.all([AAPI.getItineraries(), AAPI.getCategories()]);
  S.itineraries = itinRes.itineraries || [];
  S.categories = catRes.categories || [];
  renderItineraryList(S.itineraries);
}

function renderItineraryList(list) {
  const vc = document.getElementById('viewContainer');
  vc.innerHTML = `
    <div class="toolbar">
      <div class="search-box"><i class="fas fa-magnifying-glass"></i><input id="itinSearch" placeholder="Search itineraries..." oninput="filterItineraries()"></div>
      <select class="select-filter" id="itinCatFilter" onchange="filterItineraries()">
        <option value="">All Categories</option>
        ${S.categories.map(c => `<option value="${c._id}">${c.name}</option>`).join('')}
      </select>
      <select class="select-filter" id="itinStatusFilter" onchange="filterItineraries()">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="draft">Draft</option>
      </select>
      <button class="btn btn-primary" onclick="openItineraryModal()"><i class="fas fa-plus"></i> Add Itinerary</button>
    </div>

    ${list.length ? `
    <div class="data-grid" id="itinGrid">
      ${list.map(itinCard).join('')}
    </div>
    <p style="font-size:12px;color:var(--ink-soft);margin-top:14px">${list.length} itinerar${list.length === 1 ? 'y' : 'ies'} found</p>`
      : `<div class="empty-state"><i class="fas fa-map-location-dot"></i><h4>No itineraries yet</h4><p>Click "Add Itinerary" to create your first tour package.</p></div>`}`;
}

function itinCard(it) {
  const catName = it.category?.name || S.categories.find(c => c._id === it.category)?.name || 'Uncategorized';
  return `
    <div class="data-card">
      <div class="data-card-img" style="background-image:url('${it.cardImage || '/images/herobanner.jpg'}')">
        ${it.badge ? `<div class="data-card-badge">${it.badge}</div>` : ''}
        <div class="data-card-status status-${it.status}">${it.status}</div>
      </div>
      <div class="data-card-body">
        <div class="data-card-cat">${catName}</div>
        <div class="data-card-title">${it.title}</div>
        <div class="data-card-meta">
          <span>⭐ ${it.rating}</span><span>•</span><span>${it.duration || ''}</span>
          <span class="data-card-price" style="margin-left:auto">${it.currency || '$'}${it.price}</span>
        </div>
      </div>
      <div class="data-card-actions">
        <button class="btn btn-gold btn-sm" onclick="openItineraryModal('${it._id}')"><i class="fas fa-pen"></i> Edit</button>
        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteItinerary('${it._id}','${it.title.replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
      </div>
    </div>`;
}

function filterItineraries() {
  const q = document.getElementById('itinSearch').value.toLowerCase();
  const cat = document.getElementById('itinCatFilter').value;
  const status = document.getElementById('itinStatusFilter').value;
  const filtered = S.itineraries.filter(it => {
    const matchQ = !q || it.title.toLowerCase().includes(q) || (it.shortDescription || '').toLowerCase().includes(q);
    const matchCat = !cat || (it.category?._id === cat || it.category === cat);
    const matchSt = !status || it.status === status;
    return matchQ && matchCat && matchSt;
  });
  const grid = document.getElementById('itinGrid');
  if (grid) grid.innerHTML = filtered.map(itinCard).join('') || '<p style="padding:30px;color:var(--ink-soft)">No results found.</p>';
}

async function deleteItinerary(id, title) {
  confirm(`Delete "<strong>${title}</strong>"? This cannot be undone.`, async () => {
    const res = await AAPI.deleteItinerary(id);
    if (res.success) { toast('Itinerary deleted'); viewItineraries(); }
    else toast(res.message, 'error');
  });
}

// ─── Itinerary Modal ─────────────────────────────────────────
async function openItineraryModal(id) {
  const cats = S.categories.length ? S.categories : (await AAPI.getCategories()).categories || [];
  let itin = {};
  if (id) {
    const r = await AAPI.getItinerary(id);
    if (r.success) itin = r.itinerary;
  }

  const isEdit = !!id;
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.id = 'itinModal';
  ov.innerHTML = `
  <div class="modal" style="width:860px">
    <div class="modal-head">
      <h3>${isEdit ? 'Edit Itinerary' : 'Add New Itinerary'}</h3>
      <button class="modal-close" onclick="document.getElementById('itinModal').remove()"><i class="fas fa-xmark"></i></button>
    </div>
    <div class="modal-body">

      <!-- BASIC INFO -->
      <div class="section-divider"><span>Basic Info</span></div>
      <div class="form-grid">
        <div class="f-group full">
          <label>Tour Title <span class="opt">required</span></label>
          <input id="f_title" value="${esc(itin.title || '')}" placeholder="e.g. Same Day Taj Mahal Tour from Delhi" oninput="if(!document.getElementById('f_slug').dataset.manual){document.getElementById('f_slug').value=slugify(this.value)}">
        </div>
        <div class="f-group">
          <label>Slug (URL) <span class="opt">auto-generated</span></label>
          <input id="f_slug" value="${esc(itin.slug || '')}" placeholder="same-day-taj-mahal-tour" oninput="this.dataset.manual=1">
        </div>
        <div class="f-group">
          <label>Category <span class="opt">required</span></label>
          <select id="f_category">
            <option value="">— Select Category —</option>
            ${cats.map(c => `<option value="${c._id}" ${(itin.category?._id || itin.category) === c._id ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="f-group">
          <label>Badge Label</label>
          <input id="f_badge" value="${esc(itin.badge || '')}" placeholder="Best Seller / Popular / Top Pick">
        </div>
        <div class="f-group">
          <label>Category Label (card)</label>
          <input id="f_categoryLabel" value="${esc(itin.categoryLabel || '')}" placeholder="Private Car · From Delhi">
        </div>
        <div class="f-group full">
          <label>Short Description</label>
          <textarea id="f_shortDescription" rows="2">${esc(itin.shortDescription || '')}</textarea>
        </div>
      </div>

      <!-- PRICING -->
      <div class="section-divider"><span>Pricing & Duration</span></div>
      <div class="form-grid">
        <div class="f-group"><label>Price <span class="opt">required</span></label><input type="number" id="f_price" value="${itin.price || ''}" placeholder="49"></div>
        <div class="f-group"><label>Discount Price <span class="opt">optional</span></label><input type="number" id="f_discountPrice" value="${itin.discountPrice || ''}" placeholder="39"></div>
        <div class="f-group"><label>Currency Symbol</label><input id="f_currency" value="${esc(itin.currency || '$')}" placeholder="$"></div>
        <div class="f-group"><label>Duration</label><input id="f_duration" value="${esc(itin.duration || '')}" placeholder="12 Hours / 7 Days 6 Nights"></div>
        <div class="f-group"><label>Rating</label><input type="number" step="0.1" min="0" max="5" id="f_rating" value="${itin.rating || 4.9}"></div>
        <div class="f-group"><label>Review Count</label><input type="number" id="f_reviewCount" value="${itin.reviewCount || 0}"></div>
      </div>

      <!-- STATUS & FLAGS -->
      <div class="section-divider"><span>Status</span></div>
      <div class="toggle-row">
        <div><strong>Featured Tour</strong><p>Show this tour in the "Top Picks" / featured section.</p></div>
        <label class="switch"><input type="checkbox" id="f_featured" ${itin.featured ? 'checked' : ''}><span class="slider"></span></label>
      </div>
      <div class="f-group">
        <label>Status</label>
        <select id="f_status">
          <option value="active" ${itin.status === 'active' ? 'selected' : ''}>Active (Live)</option>
          <option value="draft" ${itin.status === 'draft' ? 'selected' : ''}>Draft (Hidden)</option>
          <option value="inactive" ${itin.status === 'inactive' ? 'selected' : ''}>Inactive</option>
        </select>
      </div>

      <!-- IMAGES -->
      <div class="section-divider"><span>Images</span></div>
      <div class="f-group">
        <label>Card / Thumbnail Image</label>
        <div class="img-upload-box" onclick="document.getElementById('cardImgFile').click()">
          <img id="cardImgPreview" src="${itin.cardImage || ''}" style="display:${itin.cardImage ? 'block' : 'none'}">
          <i class="fas fa-cloud-arrow-up" style="display:${itin.cardImage ? 'none' : 'block'}"></i>
          <span>${itin.cardImage ? 'Click to change image' : 'Click to upload card image'}</span>
          <input type="file" id="cardImgFile" accept="image/*" style="display:none">
        </div>
        <input type="hidden" id="f_cardImage" value="${esc(itin.cardImage || '')}">
      </div>
      <div class="f-group">
        <label>Gallery Images <span class="opt">up to 10</span></label>
        <button type="button" class="btn btn-outline btn-sm add-row-btn" onclick="document.getElementById('galleryInput').click()"><i class="fas fa-plus"></i> Add Images</button>
        <input type="file" id="galleryInput" accept="image/*" multiple style="display:none">
        <div class="gallery-thumbs" id="galleryThumbs">
          ${(itin.galleryImages || []).map((url, i) => `
          <div class="gallery-thumb" data-url="${url}">
            <img src="${url}">
            <button type="button" onclick="removeGalleryThumb(this)"><i class="fas fa-xmark"></i></button>
          </div>`).join('')}
        </div>
      </div>

      <!-- ABOUT -->
      <div class="section-divider"><span>About This Tour</span></div>
      <div class="f-group"><label>About Section Title</label><input id="f_aboutTitle" value="${esc(itin.aboutTitle || 'Experience the Heart of India')}"></div>
      <div class="f-group">
        <label>About Paragraphs <span class="opt">one per box</span></label>
        <div class="repeat-list" id="aboutList">
          ${(itin.aboutParagraphs || ['']).map(p => `
          <div class="repeat-row">
            <div class="repeat-fields"><textarea class="about-para" rows="3" placeholder="Write a paragraph...">${esc(p)}</textarea></div>
            <button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>
          </div>`).join('')}
        </div>
        <button type="button" class="btn btn-outline btn-sm add-row-btn" style="margin-top:8px" onclick="addAboutPara()"><i class="fas fa-plus"></i> Add Paragraph</button>
      </div>

      <!-- OVERVIEW ITEMS -->
      <div class="section-divider"><span>Overview Stats</span></div>
      <div class="repeat-list" id="overviewList">
        ${(itin.overview || []).map(o => `
        <div class="repeat-row">
          <div class="repeat-fields">
            <div class="two-col">
              <input class="ov-icon" placeholder="Icon class e.g. fas fa-clock" value="${esc(o.icon || '')}">
              <input class="ov-label" placeholder="Label e.g. Duration" value="${esc(o.label || '')}">
            </div>
            <input class="ov-val" placeholder="Value e.g. 12 Hours" value="${esc(o.value || '')}">
          </div>
          <button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>
        </div>`).join('')}
      </div>
      <button type="button" class="btn btn-outline btn-sm add-row-btn" style="margin-top:8px" onclick="addOverviewRow()"><i class="fas fa-plus"></i> Add Overview Item</button>

      <!-- HIGHLIGHTS -->
      <div class="section-divider"><span>Tour Highlights</span></div>
      <div class="repeat-list" id="highlightList">
        ${(itin.highlights || []).map(h => `
        <div class="repeat-row">
          <div class="repeat-fields">
            <input class="hl-title" placeholder="Highlight title" value="${esc(h.title || '')}">
            <input class="hl-desc" placeholder="Short description" value="${esc(h.description || '')}">
          </div>
          <button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>
        </div>`).join('')}
      </div>
      <button type="button" class="btn btn-outline btn-sm add-row-btn" style="margin-top:8px" onclick="addHighlightRow()"><i class="fas fa-plus"></i> Add Highlight</button>

      <!-- DAY PLAN -->
      <div class="section-divider"><span>Day-by-Day Itinerary</span></div>
      <div class="repeat-list" id="dayPlanList">
        ${(itin.dayPlan || []).map(d => `
        <div class="repeat-row">
          <div class="repeat-fields">
            <div class="two-col">
              <input class="dp-label" placeholder="Day label e.g. Day 1" value="${esc(d.dayLabel || '')}">
              <input class="dp-title" placeholder="Title e.g. Delhi to Agra" value="${esc(d.title || '')}">
            </div>
            <input class="dp-sub" placeholder="Subtitle e.g. Agra Fort, Taj Mahal" value="${esc(d.subtitle || '')}">
            <textarea class="dp-desc" rows="2" placeholder="Day description">${esc(d.description || '')}</textarea>
            <textarea class="dp-points" rows="2" placeholder="Bullet points (one per line)">${(d.points || []).join('\n')}</textarea>
          </div>
          <button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>
        </div>`).join('')}
      </div>
      <button type="button" class="btn btn-outline btn-sm add-row-btn" style="margin-top:8px" onclick="addDayRow()"><i class="fas fa-plus"></i> Add Day</button>

      <!-- INCLUSIONS / EXCLUSIONS -->
      <div class="section-divider"><span>Inclusions &amp; Exclusions</span></div>
      <div class="form-grid">
        <div class="f-group">
          <label>Inclusions <span class="opt">one per line</span></label>
          <textarea id="f_inclusions" rows="6" placeholder="Private AC vehicle&#10;Expert guide&#10;Entrance fees">${(itin.inclusions || []).join('\n')}</textarea>
        </div>
        <div class="f-group">
          <label>Exclusions <span class="opt">one per line</span></label>
          <textarea id="f_exclusions" rows="6" placeholder="Flights&#10;Tips&#10;Camera fees">${(itin.exclusions || []).join('\n')}</textarea>
        </div>
      </div>

      <!-- SEO -->
      <div class="section-divider"><span>SEO (for this tour page)</span></div>
      <div class="f-group"><label>SEO Title</label><input id="f_seoTitle" value="${esc(itin.seoTitle || '')}" placeholder="Tour title for Google (55–60 chars)"></div>
      <div class="f-group"><label>SEO Description</label><textarea id="f_seoDescription" rows="2" placeholder="Meta description (150–160 chars)">${esc(itin.seoDescription || '')}</textarea></div>
      <div class="f-group"><label>Keywords</label><input id="f_seoKeywords" value="${esc(itin.seoKeywords || '')}" placeholder="taj mahal tour, agra tour, same day tour"></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-outline" onclick="document.getElementById('itinModal').remove()">Cancel</button>
      <button class="btn btn-primary" id="saveItinBtn" onclick="saveItinerary('${id || ''}')"><i class="fas fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Create Itinerary'}</button>
    </div>
  </div>`;
  document.body.appendChild(ov);

  // Card image upload
  document.getElementById('cardImgFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const preview = document.getElementById('cardImgPreview');
    preview.src = URL.createObjectURL(file);
    preview.style.display = 'block';
    const res = await AAPI.uploadImage(file);
    if (res.success) { document.getElementById('f_cardImage').value = res.url; toast('Card image uploaded'); }
    else toast(res.message, 'error');
  });

  // Gallery upload
  document.getElementById('galleryInput').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    const res = await AAPI.uploadImages(files);
    if (res.success) {
      const thumbs = document.getElementById('galleryThumbs');
      res.urls.forEach(url => {
        const d = document.createElement('div');
        d.className = 'gallery-thumb'; d.dataset.url = url;
        d.innerHTML = `<img src="${url}"><button type="button" onclick="removeGalleryThumb(this)"><i class="fas fa-xmark"></i></button>`;
        thumbs.appendChild(d);
      });
      toast(`${res.urls.length} image(s) uploaded`);
    } else toast(res.message, 'error');
  });
}

function removeGalleryThumb(btn) { btn.parentNode.remove(); }
function addAboutPara() {
  const row = document.createElement('div'); row.className = 'repeat-row';
  row.innerHTML = `<div class="repeat-fields"><textarea class="about-para" rows="3" placeholder="Write a paragraph..."></textarea></div><button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>`;
  document.getElementById('aboutList').appendChild(row);
}
function addOverviewRow() {
  const row = document.createElement('div'); row.className = 'repeat-row';
  row.innerHTML = `<div class="repeat-fields"><div class="two-col"><input class="ov-icon" placeholder="Icon e.g. fas fa-clock"><input class="ov-label" placeholder="Label e.g. Duration"></div><input class="ov-val" placeholder="Value e.g. 12 Hours"></div><button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>`;
  document.getElementById('overviewList').appendChild(row);
}
function addHighlightRow() {
  const row = document.createElement('div'); row.className = 'repeat-row';
  row.innerHTML = `<div class="repeat-fields"><input class="hl-title" placeholder="Highlight title"><input class="hl-desc" placeholder="Short description"></div><button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>`;
  document.getElementById('highlightList').appendChild(row);
}
function addDayRow() {
  const row = document.createElement('div'); row.className = 'repeat-row';
  row.innerHTML = `<div class="repeat-fields"><div class="two-col"><input class="dp-label" placeholder="Day label e.g. Day 1"><input class="dp-title" placeholder="Title e.g. Delhi to Agra"></div><input class="dp-sub" placeholder="Subtitle"><textarea class="dp-desc" rows="2" placeholder="Day description"></textarea><textarea class="dp-points" rows="2" placeholder="Bullet points (one per line)"></textarea></div><button type="button" class="repeat-remove" onclick="this.parentNode.remove()"><i class="fas fa-xmark"></i></button>`;
  document.getElementById('dayPlanList').appendChild(row);
}

function g(id) { return document.getElementById(id); }
function tv(id) { return (g(id)?.value || '').trim(); }
function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

async function saveItinerary(id) {
  const btn = document.getElementById('saveItinBtn');
  btn.disabled = true; btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Saving…';

  const galleryImages = Array.from(document.querySelectorAll('#galleryThumbs .gallery-thumb')).map(d => d.dataset.url).filter(Boolean);
  const overview = Array.from(document.querySelectorAll('#overviewList .repeat-row')).map(r => ({
    icon: r.querySelector('.ov-icon')?.value || '',
    label: r.querySelector('.ov-label')?.value || '',
    value: r.querySelector('.ov-val')?.value || ''
  })).filter(o => o.label && o.value);
  const highlights = Array.from(document.querySelectorAll('#highlightList .repeat-row')).map(r => ({
    title: r.querySelector('.hl-title')?.value || '',
    description: r.querySelector('.hl-desc')?.value || ''
  })).filter(h => h.title);
  const dayPlan = Array.from(document.querySelectorAll('#dayPlanList .repeat-row')).map(r => ({
    dayLabel: r.querySelector('.dp-label')?.value || '',
    title: r.querySelector('.dp-title')?.value || '',
    subtitle: r.querySelector('.dp-sub')?.value || '',
    description: r.querySelector('.dp-desc')?.value || '',
    points: (r.querySelector('.dp-points')?.value || '').split('\n').map(s => s.trim()).filter(Boolean)
  })).filter(d => d.title);
  const aboutParagraphs = Array.from(document.querySelectorAll('.about-para')).map(t => t.value.trim()).filter(Boolean);

  const payload = {
    title: tv('f_title'), slug: tv('f_slug'),
    category: tv('f_category'),
    badge: tv('f_badge'), categoryLabel: tv('f_categoryLabel'),
    shortDescription: tv('f_shortDescription'),
    price: Number(tv('f_price')), discountPrice: tv('f_discountPrice') ? Number(tv('f_discountPrice')) : undefined,
    currency: tv('f_currency') || '$',
    duration: tv('f_duration'), rating: Number(tv('f_rating')) || 4.9, reviewCount: Number(tv('f_reviewCount')) || 0,
    featured: g('f_featured').checked, status: tv('f_status'),
    cardImage: tv('f_cardImage'), galleryImages,
    aboutTitle: tv('f_aboutTitle'), aboutParagraphs,
    overview, highlights, dayPlan,
    inclusions: tv('f_inclusions').split('\n').map(s => s.trim()).filter(Boolean),
    exclusions: tv('f_exclusions').split('\n').map(s => s.trim()).filter(Boolean),
    seoTitle: tv('f_seoTitle'), seoDescription: tv('f_seoDescription'), seoKeywords: tv('f_seoKeywords'),
  };

  if (!payload.title) { toast('Tour title is required.', 'error'); btn.disabled = false; btn.innerHTML = '<i class="fas fa-floppy-disk"></i> Save'; return; }
  if (!payload.category) { toast('Please select a category.', 'error'); btn.disabled = false; btn.innerHTML = '<i class="fas fa-floppy-disk"></i> Save'; return; }

  const res = id ? await AAPI.updateItinerary(id, payload) : await AAPI.createItinerary(payload);
  if (res.success) {
    toast(id ? 'Itinerary updated!' : 'Itinerary created!', 'success');
    document.getElementById('itinModal').remove();
    viewItineraries();
  } else {
    toast(res.message, 'error');
    btn.disabled = false; btn.innerHTML = '<i class="fas fa-floppy-disk"></i> Save Changes';
  }
}

// ═══════════════════════════════════════════════════════════════
// VIEW: CATEGORIES
// ═══════════════════════════════════════════════════════════════
async function viewCategories() {
  const res = await AAPI.getCategories('');
  S.categories = res.categories || [];
  renderCategoryList(S.categories);
}

function renderCategoryList(list) {
  const vc = document.getElementById('viewContainer');
  vc.innerHTML = `
    <div class="toolbar">
      <div class="search-box"><i class="fas fa-magnifying-glass"></i><input id="catSearch" placeholder="Search categories..." oninput="filterCategories()"></div>
      <button class="btn btn-primary" onclick="openCategoryModal()"><i class="fas fa-plus"></i> Add Category</button>
    </div>
    ${list.length ? `
    <div class="data-grid" id="catGrid">
      ${list.map(catCard).join('')}
    </div>` : `<div class="empty-state"><i class="fas fa-layer-group"></i><h4>No categories yet</h4><p>Click "Add Category" to create your first.</p></div>`}`;
}

function catCard(cat) {
  return `
    <div class="data-card">
      <div class="data-card-img" style="background-image:url('${cat.image || '/images/herobanner.jpg'}')">
        <div class="data-card-status status-${cat.status}">${cat.status}</div>
      </div>
      <div class="data-card-body">
        <div class="data-card-cat">Slug: ${cat.slug}</div>
        <div class="data-card-title">${cat.name}</div>
        <div class="data-card-meta"><span style="font-size:11.5px;color:var(--ink-soft)">${cat.description || '—'}</span></div>
      </div>
      <div class="data-card-actions">
        <button class="btn btn-gold btn-sm" onclick="openCategoryModal('${cat._id}')"><i class="fas fa-pen"></i> Edit</button>
        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteCategory('${cat._id}','${cat.name.replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
      </div>
    </div>`;
}

function filterCategories() {
  const q = document.getElementById('catSearch').value.toLowerCase();
  const filtered = S.categories.filter(c => c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q));
  const grid = document.getElementById('catGrid');
  if (grid) grid.innerHTML = filtered.map(catCard).join('') || '<p style="padding:30px;color:var(--ink-soft)">No results found.</p>';
}

async function deleteCategory(id, name) {
  confirm(`Delete category "<strong>${name}</strong>"? If it has itineraries you'll need to confirm force-delete.`, async () => {
    let res = await AAPI.deleteCategory(id);
    if (!res.success && res.message && res.message.includes('itinerary')) {
      confirm(`⚠️ ${res.message}<br><br>Force delete and unlink all itineraries?`, async () => {
        res = await AAPI.deleteCategory(id, true);
        if (res.success) { toast('Category force-deleted'); viewCategories(); }
        else toast(res.message, 'error');
      });
    } else if (res.success) { toast('Category deleted'); viewCategories(); }
    else toast(res.message, 'error');
  });
}

async function openCategoryModal(id) {
  let cat = {};
  if (id) { const r = await AAPI.getCategory(id); if (r.success) cat = r.category; }
  const isEdit = !!id;

  const ov = document.createElement('div');
  ov.className = 'modal-overlay'; ov.id = 'catModal';
  ov.innerHTML = `
  <div class="modal" style="width:560px">
    <div class="modal-head">
      <h3>${isEdit ? 'Edit Category' : 'Add Category'}</h3>
      <button class="modal-close" onclick="document.getElementById('catModal').remove()"><i class="fas fa-xmark"></i></button>
    </div>
    <div class="modal-body">
      <div class="f-group"><label>Name <span class="opt">required</span></label>
        <input id="c_name" value="${esc(cat.name || '')}" placeholder="e.g. Sunrise Tours" oninput="if(!document.getElementById('c_slug').dataset.manual){document.getElementById('c_slug').value=slugify(this.value)}">
      </div>
      <div class="f-group"><label>Slug</label><input id="c_slug" value="${esc(cat.slug || '')}" placeholder="sunrise-tours" oninput="this.dataset.manual=1"></div>
      <div class="f-group"><label>Description</label><textarea id="c_description" rows="2" placeholder="Short category description">${esc(cat.description || '')}</textarea></div>
      <div class="f-group"><label>Icon class <span class="opt">optional</span></label><input id="c_icon" value="${esc(cat.icon || '')}" placeholder="fas fa-sun"></div>
      <div class="f-group">
        <label>Cover Image</label>
        <div class="img-upload-box" onclick="document.getElementById('catImgFile').click()">
          <img id="catImgPrev" src="${cat.image || ''}" style="display:${cat.image ? 'block' : 'none'}">
          <i class="fas fa-cloud-arrow-up" style="display:${cat.image ? 'none' : 'block'}"></i>
          <span>${cat.image ? 'Click to change' : 'Click to upload'}</span>
          <input type="file" id="catImgFile" accept="image/*" style="display:none">
        </div>
        <input type="hidden" id="c_image" value="${esc(cat.image || '')}">
      </div>
      <div class="f-group"><label>Display Order</label><input type="number" id="c_order" value="${cat.order ?? 0}"></div>
      <div class="f-group"><label>Status</label>
        <select id="c_status">
          <option value="active" ${cat.status !== 'inactive' ? 'selected' : ''}>Active</option>
          <option value="inactive" ${cat.status === 'inactive' ? 'selected' : ''}>Inactive</option>
        </select>
      </div>

      <div class="section-divider"><span>SEO</span></div>
      <div class="f-group"><label>SEO Title</label><input id="c_seoTitle" value="${esc(cat.seoTitle || '')}" placeholder="Category page title for Google"></div>
      <div class="f-group"><label>SEO Description</label><textarea id="c_seoDescription" rows="2">${esc(cat.seoDescription || '')}</textarea></div>
      <div class="f-group"><label>Keywords</label><input id="c_seoKeywords" value="${esc(cat.seoKeywords || '')}"></div>
    </div>
    <div class="modal-foot">
      <button class="btn btn-outline" onclick="document.getElementById('catModal').remove()">Cancel</button>
      <button class="btn btn-primary" id="saveCatBtn" onclick="saveCategory('${id || ''}')"><i class="fas fa-floppy-disk"></i> ${isEdit ? 'Save Changes' : 'Create Category'}</button>
    </div>
  </div>`;
  document.body.appendChild(ov);

  document.getElementById('catImgFile').addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const prev = document.getElementById('catImgPrev');
    prev.src = URL.createObjectURL(file); prev.style.display = 'block';
    const res = await AAPI.uploadImage(file);
    if (res.success) { document.getElementById('c_image').value = res.url; toast('Image uploaded'); }
    else toast(res.message, 'error');
  });
}

async function saveCategory(id) {
  const btn = document.getElementById('saveCatBtn');
  btn.disabled = true; btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Saving…';
  const payload = {
    name: tv('c_name'), slug: tv('c_slug'), description: tv('c_description'),
    icon: tv('c_icon'), image: tv('c_image'), order: Number(tv('c_order')) || 0, status: tv('c_status'),
    seoTitle: tv('c_seoTitle'), seoDescription: tv('c_seoDescription'), seoKeywords: tv('c_seoKeywords'),
  };
  if (!payload.name) { toast('Category name is required.', 'error'); btn.disabled = false; btn.innerHTML = '<i class="fas fa-floppy-disk"></i> Save'; return; }
  const res = id ? await AAPI.updateCategory(id, payload) : await AAPI.createCategory(payload);
  if (res.success) { toast(id ? 'Category updated!' : 'Category created!'); document.getElementById('catModal').remove(); viewCategories(); }
  else { toast(res.message, 'error'); btn.disabled = false; btn.innerHTML = '<i class="fas fa-floppy-disk"></i> Save Changes'; }
}

// ═══════════════════════════════════════════════════════════════
// VIEW: SEO MANAGER
// ═══════════════════════════════════════════════════════════════
async function viewSeo() {
  const res = await AAPI.getAllSeo();
  const seoMap = {};
  (res.seo || []).forEach(s => seoMap[s.page] = s);
  renderSeoView(seoMap, 'home');
  window._seoMap = seoMap;
  window._seoActive = 'home';
}

function renderSeoView(seoMap, activePage) {
  const pages = [
    { key: 'home', label: '🏠 Home Page' },
    { key: 'category-page', label: '🗂 Category Page' },
    { key: 'itinerary-page', label: '🗺 Itinerary Page' },
    { key: 'global', label: '🌐 Global Defaults' },
  ];
  const vc = document.getElementById('viewContainer');
  vc.innerHTML = `
    <div class="seo-tabs">
      ${pages.map(p => `<button class="seo-tab ${p.key === activePage ? 'active' : ''}" onclick="switchSeoTab('${p.key}')">${p.label}</button>`).join('')}
    </div>
    <div id="seoForm"></div>`;
  renderSeoForm(seoMap[activePage] || { page: activePage }, activePage);
}

function switchSeoTab(page) {
  window._seoActive = page;
  document.querySelectorAll('.seo-tab').forEach(b => b.classList.toggle('active', b.textContent.includes(page === 'home' ? 'Home' : page === 'category-page' ? 'Category' : page === 'itinerary-page' ? 'Itinerary' : 'Global')));
  renderSeoForm(window._seoMap[page] || { page }, page);
}

function renderSeoForm(seo, page) {
  const f = document.getElementById('seoForm');
  f.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <div><h3>SEO Settings</h3><p>These values control how this page appears in Google search results.</p></div>
        <button class="btn btn-primary" onclick="saveSeo('${page}')"><i class="fas fa-floppy-disk"></i> Save SEO</button>
      </div>

      <div class="form-grid">
        <div class="f-group full">
          <label>Page Title <span class="opt">55–60 chars recommended</span></label>
          <input id="seo_title" value="${esc(seo.title || '')}" placeholder="Taj Mahal Journeys | Premium Agra Tours" oninput="updateSeoPreview()">
          <div class="char-count" id="cc_title">${(seo.title || '').length}/60</div>
        </div>
        <div class="f-group full">
          <label>Meta Description <span class="opt">150–160 chars</span></label>
          <textarea id="seo_desc" rows="3" placeholder="Book unforgettable Taj Mahal tours..." oninput="updateSeoPreview()">${esc(seo.description || '')}</textarea>
          <div class="char-count" id="cc_desc">${(seo.description || '').length}/160</div>
        </div>
        <div class="f-group full">
          <label>Keywords <span class="opt">comma separated</span></label>
          <input id="seo_kw" value="${esc(seo.keywords || '')}" placeholder="taj mahal tour, agra tour packages, golden triangle">
        </div>
        <div class="f-group">
          <label>OG Title (Social Share)</label>
          <input id="seo_ogTitle" value="${esc(seo.ogTitle || '')}" placeholder="Defaults to page title">
        </div>
        <div class="f-group">
          <label>OG Description</label>
          <input id="seo_ogDesc" value="${esc(seo.ogDescription || '')}" placeholder="Defaults to meta description">
        </div>
        <div class="f-group full">
          <label>OG Image URL <span class="opt">1200x630 recommended</span></label>
          <input id="seo_ogImg" value="${esc(seo.ogImage || '')}" placeholder="/images/og-image.jpg">
        </div>
        <div class="f-group full">
          <label>Canonical URL <span class="opt">optional</span></label>
          <input id="seo_canonical" value="${esc(seo.canonicalUrl || '')}" placeholder="https://tajmahaljourneys.com/">
        </div>
      </div>

      <div class="section-divider"><span>Google Preview</span></div>
      <div class="seo-preview" id="seoPreview">
        <div class="sp-title" id="prev_title">${esc(seo.title || 'Page Title')}</div>
        <div class="sp-url" id="prev_url">${seo.canonicalUrl || window.location.origin}</div>
        <div class="sp-desc" id="prev_desc">${esc(seo.description || 'Meta description will appear here...')}</div>
      </div>
    </div>`;
}

function updateSeoPreview() {
  const t = document.getElementById('seo_title')?.value || '';
  const d = document.getElementById('seo_desc')?.value || '';
  const ct = document.getElementById('cc_title');
  const cd = document.getElementById('cc_desc');
  if (ct) { ct.textContent = `${t.length}/60`; ct.classList.toggle('warn', t.length > 60); }
  if (cd) { cd.textContent = `${d.length}/160`; cd.classList.toggle('warn', d.length > 160); }
  const pt = document.getElementById('prev_title'); if (pt) pt.textContent = t || 'Page Title';
  const pd = document.getElementById('prev_desc'); if (pd) pd.textContent = d || 'Meta description will appear here...';
}

async function saveSeo(page) {
  const payload = {
    title: tv('seo_title'), description: tv('seo_desc'), keywords: tv('seo_kw'),
    ogTitle: tv('seo_ogTitle'), ogDescription: tv('seo_ogDesc'),
    ogImage: tv('seo_ogImg'), canonicalUrl: tv('seo_canonical'),
  };
  const res = await AAPI.updateSeo(page, payload);
  if (res.success) { toast('SEO saved!', 'success'); if (window._seoMap) window._seoMap[page] = res.seo; }
  else toast(res.message, 'error');
}

// ═══════════════════════════════════════════════════════════════
// VIEW: SETTINGS
// ═══════════════════════════════════════════════════════════════
function viewSettings() {
  const a = S.admin || {};
  document.getElementById('viewContainer').innerHTML = `
    <div class="panel" style="max-width:560px">
      <div class="panel-head"><div><h3>Profile</h3><p>Update your display name.</p></div></div>
      <div class="f-group"><label>Name</label><input id="s_name" value="${esc(a.name || '')}"></div>
      <div class="f-group"><label>Email <span class="opt">read-only</span></label><input value="${esc(a.email || '')}" disabled style="opacity:.6"></div>
      <button class="btn btn-primary" onclick="saveProfile()"><i class="fas fa-floppy-disk"></i> Save Profile</button>
    </div>

    <div class="panel" style="max-width:560px;margin-top:20px">
      <div class="panel-head"><div><h3>Change Password</h3><p>Use a strong password of at least 6 characters.</p></div></div>
      <div class="f-group"><label>Current Password</label><input type="password" id="s_curPw" placeholder="••••••••"></div>
      <div class="f-group"><label>New Password</label><input type="password" id="s_newPw" placeholder="••••••••"></div>
      <div class="f-group"><label>Confirm New Password</label><input type="password" id="s_confPw" placeholder="••••••••"></div>
      <button class="btn btn-primary" onclick="changePassword()"><i class="fas fa-lock"></i> Update Password</button>
    </div>`;
}

async function saveProfile() {
  const name = tv('s_name');
  if (!name) { toast('Name cannot be empty.', 'error'); return; }
  const res = await AAPI.updateProfile({ name });
  if (res.success) { S.admin = res.admin; updateTopbar(); toast('Profile updated!'); }
  else toast(res.message, 'error');
}

async function changePassword() {
  const cur = tv('s_curPw'), nw = tv('s_newPw'), conf = tv('s_confPw');
  if (nw !== conf) { toast('Passwords do not match.', 'error'); return; }
  const res = await AAPI.changePassword({ currentPassword: cur, newPassword: nw });
  if (res.success) { toast('Password changed!'); g('s_curPw').value = ''; g('s_newPw').value = ''; g('s_confPw').value = ''; }
  else toast(res.message, 'error');
}

// ─── views map ───────────────────────────────────────────────
const views = { dashboard: viewDashboard, itineraries: viewItineraries, categories: viewCategories, seo: viewSeo, settings: viewSettings };

// ─── Topbar updater ──────────────────────────────────────────
function updateTopbar() {
  if (!S.admin) return;
  const nameEl = document.getElementById('topAdminName');
  const roleEl = document.getElementById('topAdminRole');
  const avEl = document.getElementById('topAvatar');
  if (nameEl) nameEl.textContent = S.admin.name || 'Admin';
  if (roleEl) roleEl.textContent = S.admin.role || 'admin';
  if (avEl) avEl.textContent = (S.admin.name || 'A')[0].toUpperCase();
}

// ─── INIT ─────────────────────────────────────────────────────
async function init() {
  document.getElementById('loginYear').textContent = new Date().getFullYear();

  // ✅ Pehle SARE event listeners attach karo
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.view));
  });

  document.getElementById('hamburgerBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarOverlay').classList.add('show');
  });
  document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await AAPI.logout();
    AAPI.clearToken();
    S.admin = null;
    document.getElementById('app').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
  });

  document.getElementById('pwToggle').addEventListener('click', () => {
    const inp = document.getElementById('loginPassword');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  // ✅ Ab auto-login check karo
  if (AAPI.getToken()) {
    const r = await AAPI.me();
    if (r.success && r.admin) {
      S.admin = r.admin;
      showApp();
      return;
    } else {
      AAPI.clearToken();
    }
  }

  // Login form
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');
    const errEl = document.getElementById('loginError');
    errEl.style.display = 'none';
    btn.disabled = true; btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i>';
    const res = await AAPI.login(email, password);
    if (res.success) {
      AAPI.setToken(res.token);
      S.admin = res.admin;
      showApp();
    } else {
      errEl.textContent = res.message || 'Login failed.';
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.innerHTML = '<span>Sign In</span><i class="fas fa-arrow-right-long"></i>';
    }
  });
}

// Sidebar nav
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.view));
});

// Hamburger
document.getElementById('hamburgerBtn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('show');
});
document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

// Logout
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await AAPI.logout();
  AAPI.clearToken();
  S.admin = null;
  document.getElementById('app').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
});


function showApp() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  updateTopbar();
  navigate('dashboard');
}

document.addEventListener('DOMContentLoaded', init);
