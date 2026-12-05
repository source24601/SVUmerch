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
import {requireAuthorization} from "./auth.js";

import {readFile} from "node:fs/promises";
import {sequelize, User, Item} from "./db.js";

import itemRoutes from "./routes/itemRoutes.js";
import voteRoutes from "./routes/voteRoutes.js";

import path from "node:path";

const app = express();

const hour_ms = 60 * 60 * 1000;
const pass_length = 8;
const PORT = process.env.PORT || 3000;

await sequelize.sync();
if (await Item.count() === 0) {
    const itemsText = await readFile("items.json", "utf8"); //Can change itemsText name
    await Item.bulkCreate(JSON.parse(itemsText));
}


app.use(express.json());
app.use(cookieParser());

app.use("/api", itemRoutes);
app.use("/api", voteRoutes);  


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
        secure: process.env.NODE_ENV === "production",
    });

    res.json({ id: foundUser.id, username: foundUser.username });
});



app.post("/api/logout", (req, res) => {
    res.clearCookie("token", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    res.json({message: "Logged out"});
});


//Built React stuff
const clientDistPath = path.join(import.meta.dirname, "..", "client", "dist");
app.use(express.static(clientDistPath));

app.get("/{splat}", (req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
})



app.listen(PORT, (err) => {  //revisit this port once completed with railway
    if (err) {
        console.log("Could not start:", err.message);
        return;
    }
    console.log("SVUmerch API running at http://localhost:" + PORT + "/api/items");
});



