const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const StorageProvider = require('./storage.provider');

class S3Provider extends StorageProvider {
  constructor() {
    super();
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock',
      },
    });
    this.bucketName = process.env.S3_BUCKET_NAME;
  }

  async upload(fileBuffer, fileName, mimeType) {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: fileName,
      Body: fileBuffer,
      ContentType: mimeType,
    });

    await this.s3Client.send(command);

    // Return S3 resource public URL
    return `https://${this.bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
  }

  async delete(fileUrl) {
    try {
      // Extract the key name from the S3 URL
      // Expected format: https://bucket-name.s3.region.amazonaws.com/key-name
      const urlParts = fileUrl.split('.amazonaws.com/');
      if (urlParts.length < 2) {
        throw new Error('Invalid S3 URL format');
      }
      const key = decodeURIComponent(urlParts[1]);

      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
    } catch (error) {
      console.error(`Failed to delete S3 file: ${fileUrl}`, error);
    }
  }
}

module.exports = S3Provider;
