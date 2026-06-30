const cloudinary = require('cloudinary').v2;

// 1. Configure Cloudinary
cloudinary.config({
  cloud_name: 'denptphvv',
  api_key: '131278783586929',
  api_secret: '8K9pCYcHv0NnqGnnNkzRTyS09jM'
});

async function main() {
  try {
    console.log('Starting Cloudinary onboarding script...');

    // 2. Upload an image
    const imageUrl = 'https://res.cloudinary.com/demo/image/upload/sample.jpg';
    console.log(`Uploading image from: ${imageUrl}`);
    const uploadResult = await cloudinary.uploader.upload(imageUrl);
    console.log('Secure URL:', uploadResult.secure_url);
    console.log('Public ID:', uploadResult.public_id);

    // 3. Get image details
    console.log('\nFetching image details...');
    const details = await cloudinary.api.resource(uploadResult.public_id);
    console.log('Width:', details.width);
    console.log('Height:', details.height);
    console.log('Format:', details.format);
    console.log('File Size (bytes):', details.bytes);

    // 4. Transform the image
    // - fetch_format: 'auto' (f_auto) automatically selects the best image format (e.g. AVIF/WebP) based on the browser request
    // - quality: 'auto' (q_auto) automatically optimizes compression to reduce file size without losing visible quality
    const transformedUrl = cloudinary.url(uploadResult.public_id, {
      secure: true,
      fetch_format: 'auto',
      quality: 'auto'
    });

    console.log('\nDone! Click link below to see optimized version of the image. Check the size and the format.');
    console.log(transformedUrl);

  } catch (error) {
    console.error('Error during Cloudinary operations:', error);
  }
}

main();
