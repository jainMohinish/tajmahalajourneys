/* ===== Admin API Helper ===== */
const AAPI = {
  base: '/api',

  getToken() { return localStorage.getItem('tmj_token'); },
  setToken(t) { localStorage.setItem('tmj_token', t); },
  clearToken() { localStorage.removeItem('tmj_token'); },

  headers(isForm) {
    const h = { Authorization: `Bearer ${this.getToken()}` };
    if (!isForm) h['Content-Type'] = 'application/json';
    return h;
  },

  async request(method, path, body, isForm) {
    try {
      const opts = { method, headers: this.headers(isForm) };
      if (body) opts.body = isForm ? body : JSON.stringify(body);
      const res = await fetch(`${this.base}${path}`, opts);
      const data = await res.json();
      if (res.status === 401) {
        this.clearToken();
        window.location.reload();
      }
      return data;
    } catch (e) {
      return { success: false, message: 'Network error. Is the server running?' };
    }
  },

  get(path)            { return this.request('GET', path); },
  post(path, body)     { return this.request('POST', path, body); },
  put(path, body)      { return this.request('PUT', path, body); },
  del(path)            { return this.request('DELETE', path); },
  upload(path, fd)     { return this.request('POST', path, fd, true); },

  // Auth
  login(email, password) { return this.post('/auth/login', { email, password }); },
  me()                   { return this.get('/auth/me'); },
  logout()               { return this.post('/auth/logout'); },
  updateProfile(d)       { return this.put('/auth/profile', d); },
  changePassword(d)      { return this.put('/auth/change-password', d); },

  // Categories
  getCategories(q='')      { return this.get(`/categories?all=true${q}`); },
  getCategory(id)          { return this.get(`/categories/${id}`); },
  createCategory(d)        { return this.post('/categories', d); },
  updateCategory(id, d)    { return this.put(`/categories/${id}`, d); },
  deleteCategory(id, force) { return this.del(`/categories/${id}${force?'?force=true':''}`); },

  // Itineraries
  getItineraries(q='')     { return this.get(`/itineraries?all=true${q}`); },
  getItinerary(id)         { return this.get(`/itineraries/${id}`); },
  createItinerary(d)       { return this.post('/itineraries', d); },
  updateItinerary(id, d)   { return this.put(`/itineraries/${id}`, d); },
  deleteItinerary(id)      { return this.del(`/itineraries/${id}`); },
  getStats()               { return this.get('/itineraries/stats/summary'); },

  // SEO
  getAllSeo()               { return this.get('/seo'); },
  updateSeo(page, d)       { return this.put(`/seo/${page}`, d); },

  // Upload
  uploadImage(file) {
    const fd = new FormData();
    fd.append('image', file);
    return this.upload('/upload', fd);
  },
  uploadImages(files) {
    const fd = new FormData();
    files.forEach(f => fd.append('images', f));
    return this.upload('/upload/multiple', fd);
  },
};
