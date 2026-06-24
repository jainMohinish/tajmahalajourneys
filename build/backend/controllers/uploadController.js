// @desc   Upload single image
// @route  POST /api/upload
const uploadImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded.' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({ success: true, message: 'Image uploaded successfully.', url: fileUrl });
};

// @desc   Upload multiple images
// @route  POST /api/upload/multiple
const uploadImages = (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, message: 'No files uploaded.' });
  }
  const urls = req.files.map((f) => `/uploads/${f.filename}`);
  res.status(201).json({ success: true, message: 'Images uploaded successfully.', urls });
};

module.exports = { uploadImage, uploadImages };
