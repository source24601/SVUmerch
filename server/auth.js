//P4 - DO NOT CHANGE

import jwt from "jsonwebtoken";

export function requireAuthorization(req, res, next) {
    const token = req.cookies.token;

    if (token === undefined) {
        return res.status(401).json({error: "Must be logged in"});
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({error: "Login expired. Please log in"});
    }

}


