module.exports = {
  ensureAuthenticated: function(req, res, next) {
    if (req.isAuthenticated()) {
      return next();
    }
    req.flash('error_msg', 'Please log in to view this resource');
    res.redirect('/auth/login');
  },

  ensureRole: function(...allowedRoles) {
    const normalized = allowedRoles.map(r => String(r).toUpperCase());
    return function(req, res, next) {
      if (!req.isAuthenticated || !req.isAuthenticated()) {
        req.flash('error_msg', 'Please log in to view this resource');
        return res.redirect('/auth/login');
      }
      const userRole = String(req.user?.role || '').toUpperCase();
      if (!normalized.includes(userRole)) {
        return res.status(403).render('error', { message: 'Access denied' });
      }
      return next();
    };
  }
};