import Router from "express";
import { signup, loginUser } from "../controllers/auth.js";
import {
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
} from "../controllers/book.js";
import upload from "../middlewares/multer.js";
import { auth } from "../middlewares/auth.js";

const router = Router();

//user routes
router.post("/users/register", upload.single("profilePicture"), signup);
router.post("/users/login", loginUser);

//book routes
router.post("/books", auth, upload.single("image"), createBook);
router.get("/books", getBooks);
router.get("/books/:id", getBookById);
router.put("/books/:id", auth, upload.single("image"), updateBook);
router.delete("/books/:id", auth, deleteBook);

export default router;
