var mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: '../../.env', quiet: true });

const mongoURL = process.env.MONGO_URL;
mongoose.connect(mongoURL);

const db = mongoose.connection;

module.exports = db;
