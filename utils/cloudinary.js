import { v2 as cloudinaryV2 } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

export const connectCloudinary = () => {
  try {
    cloudinaryV2.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    console.log("Cloudinary connected successfully");
  } catch (error) {
    console.error("Cloudinary connection error:", error);
    process.exit(1); // Exit process with failure
  }
};

export const uploadImage = async (filePath) => {
  try {
    const result = await cloudinaryV2.uploader.upload(filePath, {
      folder: "uploads",
    });
    if (!result || !result.secure_url) {
      throw new Error("Image upload failed");
    }
    return result;
  } catch (error) {
    console.error("Image upload error:", error);
    throw error;
  }
};

export const deleteImage = async (publicId) => {
  if (!publicId) {
    throw new Error("Missing publicId for image deletion.");
  }

  try {
    const { result } = await cloudinaryV2.uploader.destroy(publicId);
    if (result !== "ok") {
      throw new Error(`Cloudinary deletion failed: ${result}`);
    }
    return result;
  } catch (error) {
    console.error(`Failed to delete image [${publicId}]:`, error.message);
    throw error;
  }
};
