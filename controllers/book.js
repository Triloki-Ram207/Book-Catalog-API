import Book from "../models/book.js";
import { deleteImage, uploadImage } from "../utils/cloudinary.js";

export const createBook = async (req, res) => {
  try {
    const { title, author, description, price, genre } = req.body;

    if (!title || !author || !price || !genre) {
      return res.status(400).json({ error: "All fields are required" });
    }
    let imageData = null;
    if (req.file && req.file.path) {
      const imageDetails = await uploadImage(req.file.path);
      // console.log(imageDetails);
      if (!imageDetails || !imageDetails.secure_url) {
        return res.status(500).json({ message: "Image upload failed" });
      } else {
        imageData = {
          url: imageDetails.secure_url,
          public_id: imageDetails.public_id,
        };
      }
    }
    const newBook = new Book({
      title,
      author,
      description: description || "No description provided",
      image: imageData,
      price,
      genre,
    });
    await newBook.save();
    res.status(201).json({
      success: true,
      message: "Book created successfully",
      book: newBook,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating book",
      error: error.message,
    });
  }
};

export const getBooks = async (req, res) => {
  try {
    const books = await Book.find({});
    res.json({
      success: true,
      message: "Books fetched successfully",
      books,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const getBookById = async (req, res) => {
  try {
    const { id } = req.params;
    const book = await Book.findById({ _id: id });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    res.json({
      success: true,
      message: "Book fetched successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, description, price, genre, inStock } = req.body;
    const book = await Book.findById({ _id: id });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    book.title = title || book.title;
    book.author = author || book.author;
    book.description = description || book.description;
    book.price = price || book.price;
    book.genre = genre || book.genre;
    let imageData;
    if (inStock !== undefined) book.inStock = inStock;
    if (req.file && req.file.path) {
      const imageDetails = await uploadImage(req.file.path);
      if (!imageDetails || !imageDetails.secure_url) {
        return res.status(500).json({ message: "Image upload failed" });
      } else {
        imageData = {
          url: imageDetails.secure_url,
          public_id: imageDetails.public_id,
        };
        book.image = imageData;
      }
    }
    await book.save();
    res.json({
      success: true,
      message: "Book updated successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const book = await Book.findByIdAndDelete({ _id: id });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    // if we want to delete image from cloudinary

    // console.log(book);
    // console.log(book?.image?.public_id);
    // const deleteImgFromCloudinary = await deleteImage(book?.image?.public_id);
    // if (!deleteImgFromCloudinary) {
    //   return res.status(500).json({
    //     message: "Image deletion from cloudinary failed",
    //   });
    // }
    res.json({
      success: true,
      message: "Book deleted successfully",
      book,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
