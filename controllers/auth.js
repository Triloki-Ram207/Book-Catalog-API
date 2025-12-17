import { uploadImage } from "../utils/cloudinary.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User from "../models/user.js";
dotenv.config();

export const signup = async (req, res) => {
  try {
    // console.log(req.file);
    const { name, password, email, role } = req.body;
    // Validate input
    if (!name || !password || !email) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(409)
        .json({
          error: "Conflict",
          message: "A user with this email already exists",
        });
    }
    let profilePicture;
    if (req.file && req.file.path) {
      profilePicture = req.file.path;
      const imageDetails = await uploadImage(profilePicture);
      if (!imageDetails || !imageDetails.secure_url) {
        return res.status(500).json({ message: "Image upload failed" });
      } else {
        profilePicture = imageDetails.secure_url;
      }
    } else {
      profilePicture = `https://api.dicebear.com/5.x/initials/svg?seed=${
        name?.split(" ")[0]
      } ${name?.split(" ")[1]}`;
    }
    let hashedPassword;
    try {
      // Hash the password before saving
      hashedPassword = await bcrypt.hash(password, 10);
    } catch (error) {
      console.error("Password hashing error:", error);
      return res.status(500).json({ message: "Error hashing password" });
    }
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      profilePicture,
      role,
    });
    await newUser.save();
    console.log("User registered successfully:", newUser);
    res
      .status(201)
      .json({ message: "User registered successfully", user: newUser });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    // Validate input
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    const user = await User.findOne({ email: email }).populate("books");
    console.log("User found:", user);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid password" });
    }
    const payload = {
      id: user._id,
      role: user.role,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    res.cookie("token", token, { httpOnly: true, secure: true });
    user.password = undefined;
    res
      .status(200)
      .json({
        success: true,
        message: "User logged in successfully",
        user: user,
        token,
      });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
