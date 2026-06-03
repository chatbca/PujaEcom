class StorageProvider {
  /**
   * Uploads a file
   * @param {Buffer} fileBuffer - The file buffer
   * @param {string} fileName - Destination filename
   * @param {string} mimeType - The mimetype of the file
   * @returns {Promise<string>} The uploaded file URL
   */
  async upload(fileBuffer, fileName, mimeType) {
    throw new Error('upload() method must be implemented');
  }

  /**
   * Deletes a file
   * @param {string} fileUrl - The full URL or key of the file to delete
   * @returns {Promise<void>}
   */
  async delete(fileUrl) {
    throw new Error('delete() method must be implemented');
  }
}

module.exports = StorageProvider;
