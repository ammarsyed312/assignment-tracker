var express = require('express');
var passport = require('passport');
var auth = require('../middleware/auth');
var router = express.Router();

// Display the sign-in page.
router.get('/login', function(req, res) {
  if (req.isAuthenticated()) {
    return res.redirect('/assignments');
  }

  res.render('login', {
    title: 'Sign in',
    loginError: req.query.error === '1'
  });
});

// Start Google sign-in and handle the return from Google.
router.get('/google', passport.authenticate('google', {
  scope: ['openid', 'profile']
}));

router.get('/google/callback', passport.authenticate('google', {
  successRedirect: '/assignments',
  failureRedirect: '/auth/login?error=1'
}));

// Start GitHub sign-in and handle the return from GitHub.
router.get('/github', passport.authenticate('github'));

router.get('/github/callback', passport.authenticate('github', {
  successRedirect: '/assignments',
  failureRedirect: '/auth/login?error=1'
}));

// Sign out and clear the session cookie.
router.post('/logout', auth.requireAuthentication, auth.requireFormToken, function(req, res, next) {
  req.logout(function(error) {
    if (error) return next(error);

    req.session.destroy(function(error) {
      if (error) return next(error);

      res.clearCookie('assignment.sid', { path: '/' });
      res.redirect(303, '/assignments');
    });
  });
});

module.exports = router;