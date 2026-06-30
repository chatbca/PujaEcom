const LocalProvider = require('./local.provider');
const S3Provider = require('./s3.provider');
const CloudinaryProvider = require('./cloudinary.provider');

const providerType = process.env.STORAGE_PROVIDER || 'local';
let activeProvider;

if (providerType === 's3') {
  activeProvider = new S3Provider();
  console.log('⚡ Active Storage Provider: AWS S3');
} else if (providerType === 'cloudinary') {
  activeProvider = new CloudinaryProvider();
  console.log('⚡ Active Storage Provider: Cloudinary');
} else {
  activeProvider = new LocalProvider();
  console.log('⚡ Active Storage Provider: Local Disk');
}

module.exports = activeProvider;
