// ===== Homepage Dynamic Content =====
document.addEventListener('DOMContentLoaded', async () => {
  TMJ.applySeo('home');

  // Featured / latest itineraries -> fill every ".tour-grid" section on this page
  const res = await TMJ.get('/itineraries?limit=8');
  if (res.success && res.itineraries && res.itineraries.length) {
    const grids = document.querySelectorAll('.tour-grid');
    grids.forEach((grid) => {
      grid.innerHTML = res.itineraries.map((itin) => TMJ.tourItemCard(itin)).join('');
    });

    // Also fill the "Top Picks" .tours-grid sections (hero style cards) if present
    const topGrids = document.querySelectorAll('.tours-grid');
    if (topGrids.length) {
      topGrids[0].innerHTML = res.itineraries.slice(0, 8).map((itin) => TMJ.tourGridCard(itin)).join('');
    }
  }
});
