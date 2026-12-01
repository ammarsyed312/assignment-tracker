var mongoose = require('mongoose');

module.exports = async function connectDatabase() {
  var uri = process.env.MONGODB_URI;
  var databaseName = process.env.MONGODB_DB_NAME;

  if (!uri) {
    throw new Error('MONGODB_URI is missing.');
  }

  if (databaseName !== 'assignment_tracker_bonus') {
    throw new Error('Set MONGODB_DB_NAME to assignment_tracker_bonus for the bonus.');
  }

  await mongoose.connect(uri, {
    dbName: databaseName,
    serverSelectionTimeoutMS: 10000
  });
};