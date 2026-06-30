const cloudinary = require('cloudinary').v2;
const StorageProvider = require('./storage.provider');

class CloudinaryProvider extends StorageProvider {
  constructor() {
    super();
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async upload(fileBuffer, fileName, mimeType) {
    return new Promise((resolve, reject) => {
      // Use filename without extension as the public_id
      const publicId = fileName.split('.')[0];
      
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          public_id: publicId,
          resource_type: 'auto',
        },
        (error, result) => {
          if (error) {
            return reject(error);
          }
          // Inject f_auto,q_auto transformation into the URL for automatic client-side optimization
          let optimizedUrl = result.secure_url;
          if (optimizedUrl.includes('/upload/')) {
            optimizedUrl = optimizedUrl.replace('/upload/', '/upload/f_auto,q_auto/');
          }
          resolve(optimizedUrl);
        }
      );

      uploadStream.end(fileBuffer);
    });
  }

  async delete(fileUrl) {
    try {
      // Extract public_id from the Cloudinary URL
      // Expected format: https://res.cloudinary.com/cloud_name/image/upload/v1234567/public_id.ext
      const match = fileUrl.match(/\/upload\/(?:v\d+\/)?([^\.]+)/);
      if (match && match[1]) {
        const publicId = match[1];
        await cloudinary.uploader.destroy(publicId);
        console.log(`Successfully deleted Cloudinary asset: ${publicId}`);
      }
    } catch (error) {
      console.error(`Failed to delete Cloudinary file: ${fileUrl}`, error);
    }
  }
}

module.exports = CloudinaryProvider;
