const LocalProvider = require('./local.provider');
const S3Provider = require('./s3.provider');

const providerType = process.env.STORAGE_PROVIDER || 'local';
let activeProvider;

if (providerType === 's3') {
  activeProvider = new S3Provider();
  console.log('⚡ Active Storage Provider: AWS S3');
} else {
  activeProvider = new LocalProvider();
  console.log('⚡ Active Storage Provider: Local Disk');
}

module.exports = activeProvider;
