const fs = require('fs/promises');
const path = require('path');
const StorageProvider = require('./storage.provider');

class LocalProvider extends StorageProvider {
  constructor() {
    super();
    this.uploadDir = path.join(__dirname, '../../../../uploads');
  }

  async upload(fileBuffer, fileName, mimeType) {
    // Ensure the uploads directory exists
    await fs.mkdir(this.uploadDir, { recursive: true });

    const filePath = path.join(this.uploadDir, fileName);
    
    // Save file buffer
    await fs.writeFile(filePath, fileBuffer);

    // Return the relative URL served by Express static
    return `/uploads/${fileName}`;
  }

  async delete(fileUrl) {
    try {
      // Extract filename from URL (e.g. /uploads/filename.webp)
      const fileName = path.basename(fileUrl);
      const filePath = path.join(this.uploadDir, fileName);
      
      // Delete file if exists
      await fs.unlink(filePath);
    } catch (error) {
      // Ignore if file doesn't exist, log otherwise
      if (error.code !== 'ENOENT') {
        console.error(`Failed to delete local file: ${fileUrl}`, error);
      }
    }
  }
}

module.exports = LocalProvider;
