const fs = require('fs');
const cloudinary = require('../config/cloudinaryConfig');

const cleanupTempFile = (filePath) => {
  if (!filePath) return;
  fs.unlink(filePath, () => {});
};

const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'quickdesk_attachments',
    });

    return res.status(200).json({
      message: 'File uploaded successfully',
      url: result.secure_url,
    });
  } catch (error) {
    console.error('Cloudinary Upload Error:', error.message);
    return res.status(500).json({ message: 'Error uploading file' });
  } finally {
    cleanupTempFile(req.file.path);
  }
};

module.exports = {
  uploadFile,
};
