// Owner: P2

// TODO: GET /api/items: all items + score (sum of vote values), highest first
// TODO: GET /api/items/:id: one item + its votes with each voter's username

import express from 'express';
import { Item, Vote, User } from "../db.js";

const router = express.Router();

function totalVotes(votes) {
    return votes.reduce((total, vote) => total + vote.value, 0);
}

function formatItem(item) {
    return {
        id: item.id,
        name: item.name,
        description: item.description,
        image_url: item.image_url,
        score: totalVotes(item.Votes)
    };
}

router.get("/items", async (req, res) => {
    try {
        const items = await Item.findAll({ include: [Vote] });
        const ranking = items.map(formatItem).sort((a, b) => b.score - a.score);
        res.json(ranking);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Couldn't load the items" });
    }
});

export default router;