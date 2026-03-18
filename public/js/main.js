// Placeholder for site JS. Keep here for future enhancements.
document.addEventListener('DOMContentLoaded', () => {
  // small enhancement: collapse mobile navbar after clicking a link
  const navLinks = document.querySelectorAll('.navbar-collapse .nav-link');
  navLinks.forEach(l => l.addEventListener('click', () => {
    const bsCollapse = document.querySelector('.navbar-collapse');
    if (bsCollapse && bsCollapse.classList.contains('show')) {
      const collapse = new bootstrap.Collapse(bsCollapse);
      collapse.hide();
    }
  }));
});
