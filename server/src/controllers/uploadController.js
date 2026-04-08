const fs = require('fs');
const path = require('path');
const { getStorageBucket } = require('../config/firebase');

async function uploadFile(req, res) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const bucket = getStorageBucket();
  if (bucket) {
    const destination = `uploads/${Date.now()}-${req.file.originalname}`;
    const file = bucket.file(destination);
    const stream = file.createWriteStream({ metadata: { contentType: req.file.mimetype } });

    stream.on('error', (error) => {
      console.error('Upload error', error);
      res.status(500).json({ success: false, message: 'File upload failed' });
    });

    stream.on('finish', async () => {
      try {
        const [url] = await file.getSignedUrl({ action: 'read', expires: '03-01-2500' });
        res.status(201).json({ success: true, data: { url, name: req.file.originalname, type: req.file.mimetype } });
      } catch (error) {
        console.error('Signed URL failure', error);
        res.status(500).json({ success: false, message: 'Unable to publish file' });
      }
    });

    stream.end(req.file.buffer);
    return;
  }

  const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
  await fs.promises.mkdir(uploadsDir, { recursive: true });
  const filename = `${Date.now()}-${req.file.originalname}`;
  const filePath = path.join(uploadsDir, filename);
  await fs.promises.writeFile(filePath, req.file.buffer);

  const fileUrl = `${process.env.SERVER_URL || ''}/uploads/${filename}`;
  res.status(201).json({ success: true, data: { url: fileUrl, name: req.file.originalname, type: req.file.mimetype } });
}

module.exports = { uploadFile };
