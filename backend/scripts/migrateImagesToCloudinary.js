const fs = require("fs/promises");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "../.env") });

const connectDB = require("../db/connect");
const Painting = require("../models/Painting");
const cloudinary = require("../config/cloudinary");

const imagesDirectory = path.join(
  __dirname,
  "../../frontend/public/paintings"
);

const DELETE_LOCAL_IMAGES = process.argv.includes("--delete-local");

function validateEnvironment() {
  const required = [
    "MONGO_URI",
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ];

  const missing = required.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    throw new Error(
      `Missing environment variables: ${missing.join(", ")}`
    );
  }
}

async function uploadImage(fileName) {
  const filePath = path.join(imagesDirectory, fileName);
  const publicId = `vistara/paintings/${path.parse(fileName).name}`;

  const result = await cloudinary.uploader.upload(filePath, {
    public_id: publicId,
    resource_type: "image",
    overwrite: true,
    invalidate: true,
  });

  return {
    publicId: result.public_id,
    url: result.secure_url,
  };
}

async function migrate() {
  validateEnvironment();
  await connectDB();

  const paintings = await Painting.find();

  if (paintings.length === 0) {
    throw new Error("No paintings were found in MongoDB.");
  }

  const imageFiles = (await fs.readdir(imagesDirectory))
    .filter((fileName) => /^painting\d+\.jpg$/i.test(fileName))
    .sort((a, b) => {
      const aNumber = Number.parseInt(a.match(/\d+/)[0], 10);
      const bNumber = Number.parseInt(b.match(/\d+/)[0], 10);
      return aNumber - bNumber;
    });

  if (imageFiles.length !== 24) {
    throw new Error(
      `Expected 24 painting images, but found ${imageFiles.length}.`
    );
  }

  console.log(`Found ${paintings.length} paintings in MongoDB.`);
  console.log(`Found ${imageFiles.length} local painting images.`);
  console.log("Starting Cloudinary migration...\n");

  const uploaded = new Map();

  for (const fileName of imageFiles) {
    const existing = await Painting.findOne({
      imageUrls: { $regex: `${path.parse(fileName).name}\\.jpg$`, $options: "i" },
    });

    if (!existing) {
      throw new Error(
        `Could not find a MongoDB painting referencing ${fileName}.`
      );
    }

    const result = await uploadImage(fileName);
    uploaded.set(fileName, result);

    console.log(`Uploaded ${fileName} → ${result.url}`);
  }

  for (const painting of paintings) {
    let changed = false;

    const newImageUrls = (painting.imageUrls || []).map((url) => {
      if (/^https:\/\/res\.cloudinary\.com\//i.test(url)) {
        return url;
      }

      const fileName = path.basename(url.split("?")[0]);
      const result = uploaded.get(fileName);

      if (!result) {
        return url;
      }

      changed = true;
      return result.url;
    });

    if (changed) {
      painting.imageUrls = newImageUrls;
      await painting.save();
      console.log(`Updated MongoDB: ${painting.title}`);
    }
  }

  // Verify every migrated image is now represented by a Cloudinary URL.
  const remainingLocalUrls = await Painting.countDocuments({
    imageUrls: {
      $elemMatch: {
        $regex: "/paintings/painting\\d+\\.jpg$",
        $options: "i",
      },
    },
  });

  if (remainingLocalUrls > 0) {
    throw new Error(
      `Migration verification failed: ${remainingLocalUrls} painting document(s) still contain local image URLs.`
    );
  }

  console.log("\nMigration verified successfully.");

  if (DELETE_LOCAL_IMAGES) {
    for (const fileName of imageFiles) {
      await fs.unlink(path.join(imagesDirectory, fileName));
    }

    console.log("Deleted all 24 local painting images.");
  } else {
    console.log(
      "Local images were kept. Run this script with --delete-local after verifying the application."
    );
  }
}

migrate()
  .catch((error) => {
    console.error("\nMigration failed:", error.message);
    process.exitCode = 1;
  });
