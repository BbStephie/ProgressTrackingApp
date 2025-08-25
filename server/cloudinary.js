const { v2: cloudinary } = require('cloudinary');
require('dotenv').config();  // load env variables from .env

// Debug logs to verify env vars
console.log('Cloudinary Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
console.log('Cloudinary API Key:', process.env.CLOUDINARY_API_KEY ? 'Exists' : 'Missing');
console.log('Cloudinary API Secret:', process.env.CLOUDINARY_API_SECRET ? 'Exists' : 'Missing');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports = cloudinary;
