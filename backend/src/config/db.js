'use strict';

const mongoose = require('mongoose');

async function connect() {
  const uri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    process.env.MONGODB_URL ||
    process.env.DB_URI;
  if (!uri) {
    const cwd = process.cwd();
    throw new Error(
      `MONGODB_URI is not set. Ensure backend/.env exists and contains MONGODB_URI. CWD=${cwd}`
    );
  }
  await mongoose.connect(uri, { dbName: 'resume_ai' });
  console.log('MongoDB connected');
}

module.exports = { connect };
