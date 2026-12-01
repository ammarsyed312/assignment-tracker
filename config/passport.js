var passport = require('passport');
var GoogleStrategy = require('passport-google-oauth20').Strategy;
var GitHubStrategy = require('passport-github2').Strategy;

// Keep the user's identity in the session without storing OAuth tokens.
function accountFromProfile(accessToken, refreshToken, profile, done) {
  if (!profile || !profile.id) return done(null, false);

  done(null, {
    id: String(profile.id),
    provider: profile.provider,
    displayName: profile.displayName || profile.username || 'Signed-in user'
  });
}

module.exports = function configurePassport(appOrigin) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: appOrigin + '/auth/google/callback',
    state: true
  }, accountFromProfile));

  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: appOrigin + '/auth/github/callback',
    state: true
  }, accountFromProfile));

  passport.serializeUser(function(user, done) {
    done(null, user);
  });

  passport.deserializeUser(function(user, done) {
    done(null, user);
  });

  return passport;
};