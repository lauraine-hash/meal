const multer = require("multer");
const path = require("path");
const fs = require("fs");

const UPLOAD_ROOT = path.join(__dirname, "..", "uploads");

// Make sure the folder exists at startup (and its subfolders)
["restaurants", "menus"].forEach((sub) => {
  const dir = path.join(UPLOAD_ROOT, sub);
  fs.mkdirSync(dir, { recursive: true });
});

const storage = (subfolder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(UPLOAD_ROOT, subfolder));
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, unique);
    },
  });

const imageFileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const isAllowed = allowed.test(path.extname(file.originalname).toLowerCase());

  if (!isAllowed) {
    return cb(new Error("Only image files (jpg, jpeg, png, webp, gif) are allowed"));
  }

  cb(null, true);
};

const limits = { fileSize: 5 * 1024 * 1024 }; // 5MB

const uploadRestaurantImage = multer({
  storage: storage("restaurants"),
  fileFilter: imageFileFilter,
  limits,
});

const uploadMenuImage = multer({
  storage: storage("menus"),
  fileFilter: imageFileFilter,
  limits,
});

// Returns the public URL path to store in the DB for a given uploaded file
const publicPath = (subfolder, filename) => `/uploads/${subfolder}/${filename}`;

module.exports = {
  uploadRestaurantImage,
  uploadMenuImage,
  publicPath,
};
