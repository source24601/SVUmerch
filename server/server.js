// OWNER: P2, P3, P4

// TODO: Copy library server.js. Keep setup + register/login/logout/me. Delete all /api/books routes.
// TODO: Seed items.json instead of books.json. Use process.env.PORT.
// P2 and P3: add ONE app.use() line each for your route file. Tell P4 when you do.

//Library code as a starter -M

import "dotenv/config";
import cookieParser from "cookie-parser";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import express from "express";
import cors from "cors";
import {validateBook} from "./books.js";
import {requireAuthorization} from "./auth.js";

import {readFile} from "node:fs/promises";
import {sequelize, Book, User} from "./db.js";

const app = express();

const hour_ms = 60 * 60 * 1000;
const pass_length = 8;

await sequelize.sync();
if (await Book.count() === 0) {
    const text = await readFile("books.json", "utf8");
    await Book.bulkCreate(JSON.parse(text));
}


app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.post("/api/register", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (typeof username !== "string" || username.trim() === "") {
        return res.status(400).json({error: "Username is required"});
    }
    if (typeof password !== "string" || password.trim() === "") {
        return res.status(400).json({error: "Password is required"});
    }
    if (password.length < pass_length) {
        return res.status(400).json({error: "Password must be at least 8 characters"});
    }

    const okUsername = username.trim();

    const existingUser = await User.findOne({where: {username: okUsername}});
    if (existingUser !== null) {
        return res.status(409).json({error: "Username taken"});
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await User.create({username: okUsername, passwordHash: passwordHash});

    res.status(201).json({id: newUser.id, username: newUser.username});
});




app.get("/api/me", requireAuthorization, (req, res) => {
    res.json({ id: req.user.id, username: req.user.username });
});

app.get("/api/books", async (req, res) => {
    res.json(await Book.findAll());
});


app.post("/api/books", requireAuthorization, async (req, res) => {
    const error = validateBook(req.body);

    if (error !== null) {
        return res.status(400).json({error: error});
    }

    const addNewBook = await Book.create({
        title: req.body.title.trim(),
        authors: req.body.authors,
        year: req.body.year ?? null,
    });
    res.status(201).json(addNewBook);
});


app.post("/api/login", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (typeof username !== "string" || username.trim() === "") {
        return res.status(400).json({error: "Username is required"});
    }
    if (typeof password !== "string" || password.trim() === "") {
        return res.status(400).json({error: "Password is required"});
    }


    const foundUser = await User.findOne({ where: {username: username.trim() }});
    if (foundUser === null) {
        return res.status(401).json({error: "Wrong username or password"});
    }

    const okPassword = await bcrypt.compare(password, foundUser.passwordHash);
    if (okPassword === false) {
        return res.status(401).json({error: "Wrong username or password"});
    }

    const token = jwt.sign(
        { id: foundUser.id, username: foundUser.username },
        process.env.JWT_SECRET,
        { expiresIn: "1 hour"}
    );

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: hour_ms,
    });

    res.json({ id: foundUser.id, username: foundUser.username });
});



app.post("/api/logout", (req, res) => {
    res.clearCookie("token", { httpOnly: true, sameSite: "lax" });
    res.json({message: "Logged out"});
});


    app.put("/api/books/:id", requireAuthorization, async (req, res) => {
    if (typeof req.body.checked_out !== "boolean") {
        return res.status(400).json({error: "checked_out must be true or false"});
    }

    const updateBook = await Book.findByPk(req.params.id);

    if (updateBook === null) {
        return res.status(404).json({error: "Book not found"});
    }

    updateBook.checked_out = req.body.checked_out;
    await updateBook.save();
    res.json(updateBook);

});



app.delete("/api/books/:id", requireAuthorization, async (req, res) => {
    const delBookCheck = await Book.findByPk(req.params.id);

    if (delBookCheck === null) {
        return res.status(404).json({error: "Book not found"});
    }

    await delBookCheck.destroy();
    res.json(delBookCheck);
});



app.listen(3000, (err) => {
    if (err) {
        console.log("Could not start:", err.message);
        return;
    }
    console.log("Library API running at http://localhost:3000/api/books");
});



