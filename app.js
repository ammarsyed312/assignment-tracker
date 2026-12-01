var createError = require('http-errors');
var express = require('express');
var path = require('path');
var logger = require('morgan');
var session = require('express-session');
var MongoStore = require('connect-mongo').MongoStore;
var configurePassport = require('./config/passport');
var auth = require('./middleware/auth');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var assignmentsRouter = require('./routes/assignments');
var authRouter = require('./routes/auth');

var requiredVariables = [
  'APP_URL',
  'MONGODB_URI',
  'MONGODB_DB_NAME',
  'SESSION_SECRET',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET'
];

requiredVariables.forEach(function(name) {
  if (!process.env[name]) {
    throw new Error('Missing environment variable: ' + name);
  }
});

if (process.env.MONGODB_DB_NAME !== 'assignment_tracker_bonus') {
  throw new Error('Set MONGODB_DB_NAME to assignment_tracker_bonus for the bonus.');
}

if (process.env.SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must be at least 32 characters.');
}

var appUrl = new URL(process.env.APP_URL);
var useSecureCookie = appUrl.protocol === 'https:';

if (!useSecureCookie &&
    !(appUrl.protocol === 'http:' && appUrl.hostname === 'localhost')) {
  throw new Error('Use HTTPS for APP_URL when deployed.');
}

var passport = configurePassport(appUrl.origin);
var app = express();

// Render handles HTTPS in front of Express.
if (useSecureCookie) {
  app.set('trust proxy', 1);
}

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.locals.currentUser = null;
app.locals.csrfToken = null;

// OAuth callbacks contain short-lived authorization codes.
app.use(logger('dev', {
  skip: function(req) {
    var requestPath = req.originalUrl.split('?')[0];
    return /^\/auth\/(google|github)\/callback\/?$/i.test(requestPath);
  }
}));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/bootstrap/dist/css', express.static(
  path.join(__dirname, 'node_modules', 'bootstrap', 'dist', 'css')
));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Keep sessions in the bonus database.
var store = MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,
  dbName: process.env.MONGODB_DB_NAME,
  collectionName: 'sessions'
});

store.on('error', function(error) {
  console.error('Session store error (' + error.name + ').');
});

app.use(session({
  name: 'assignment.sid',
  secret: process.env.SESSION_SECRET,
  store: store,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: useSecureCookie,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000
  }
}));

// Restore the signed-in user before handling any routes.
app.use(passport.initialize());
app.use(passport.session());
app.use(auth.setViewUser);

app.use(function(req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/auth', authRouter);
app.use('/assignments', assignmentsRouter);

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(function(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  var status = err.status || 500;

  if (status >= 500) {
    console.error('Request failed (' + err.name + ').');
  }

  res.status(status).render('error', {
    title: status === 404 ? 'Page Not Found' : 'Request Error',
    message: status >= 500 ? 'Please try again in a moment.' : err.message
  });
});

module.exports = app;