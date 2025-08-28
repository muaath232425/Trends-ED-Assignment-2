const express = require("express");
// mongoose
const mongoose = require("mongoose");

// express
const app = express();

// router

// product
const productsRouter = require("./routes/product");

// auth
const authRouter = require("./routes/auth");

// ejs
app.set("view engine", "ejs");


// db connect mb
mongoose.connect(
  "mongodb+srv://mmuaath30:CrG2VbTSYmy3alKG@cluster0.nlnzkrx.mongodb.net/assignment?retryWrites=true&w=majority&appName=Cluster0"
);
// middleware import
const authMiddleware = require("./middleware/authMiddleware");

// JSON body parse Most need
app.use(express.json());

// urlencoded body parse html
app.use(express.urlencoded({ extended: true }));


// product rout
app.use("/products", authMiddleware, productsRouter);


// auth rout
app.use("/auth", authRouter);

// 404
app.use((req, res) => {
  res.status(404).jeson("<h1>404 - Page Not Found</h1>");
});

app.listen(8085);
