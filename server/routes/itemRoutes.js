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
        res.status(500).json({ error: "Couldn't load items" });
    }
});

router.get("/items/:id", async (req, res) => {
    try {
        const item = await Item.findByPk(req.params.id, { include: [Vote] });
        if (!item) {
            return res.status(404).json({ error: "Item not found" });
        }

        const userIds = item.Votes.map(vote => vote.userId);
        const users = await User.findAll({
            where: { id: userIds },
            attributes: ["id", "username"]
        });

        const usernames = {};
        for (const user of users) {
            usernames[user.id] = user.username;
        }
        const reviews = item.Votes.map(vote => ({
            id: vote.id,
            value: vote.value,
            comment: vote.comment,
            username: usernames[vote.userId]
        })).sort((a, b) => b.id - a.id);
        res.json({ ...formatItem(item), reviews });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Couldn't load item" });
    }
});

export default router;