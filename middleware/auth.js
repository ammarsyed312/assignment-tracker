var crypto = require('node:crypto');
var createError = require('http-errors');

// Require a signed-in user before continuing to a protected route.
exports.requireAuthentication = function(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }

  return res.redirect('/auth/login');
};

// Make the signed-in user and form token available to EJS.
exports.setViewUser = function(req, res, next) {
  res.locals.currentUser = req.user || null;
  res.locals.csrfToken = null;

  if (req.user) {
    if (!req.session.csrfToken) {
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }

    res.locals.csrfToken = req.session.csrfToken;
  }

  next();
};

// Check that a submitted form includes this session's token.
exports.requireFormToken = function(req, res, next) {
  var submitted = req.body && req.body._csrf;
  var expected = req.session && req.session.csrfToken;
  var tokenPattern = /^[a-f0-9]{64}$/;

  if (typeof submitted !== 'string' || !tokenPattern.test(submitted) ||
      typeof expected !== 'string' || !tokenPattern.test(expected) ||
      !crypto.timingSafeEqual(Buffer.from(submitted), Buffer.from(expected))) {
    return next(createError(403, 'Open the form again and retry.'));
  }

  next();
};