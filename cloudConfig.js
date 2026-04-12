const path = require("path");
const fs = require("fs");
const multer = require("multer");
const cloudinaryLib = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const hasCloudinaryConfig =
  process.env.CLOUD_NAME &&
  process.env.CLOUD_API_KEY &&
  process.env.CLOUD_API_SECRET;

let storage;
let cloudinary = null;

if (hasCloudinaryConfig) {
  cloudinary = cloudinaryLib;
  cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
  });

  storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: "StaySphere_DEV",
      allowed_formats: ["png", "jpg", "jpeg"],
    },
  });
} else {
  const uploadDir = path.join(__dirname, "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
      cb(null, uniqueName);
    },
  });
}

module.exports = {
  cloudinary,
  storage,
};
