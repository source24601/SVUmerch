// Owner: P2

// TODO: GET /api/items: all items + score (sum of vote values), highest first
// TODO: GET /api/items/:id: one item + its votes with each voter's username

//I'm leaving myself notes so I dont confuse myself later with what i wrote and what im writing #bigcode -Alayna

import express from 'express';
import { Item, Vote, User } from "../db.js";

const router = express.Router();

function totalVotes(votes) { 
    return votes.reduce((total, vote) => total + vote.value, 0); //keeps the running TOTAL throughout the array.
}

function formatItem(item) { //building our object so it looks clean and includes the total score
    return {
        id: item.id,
        name: item.name,
        description: item.description,
        image_url: item.image_url,
        score: totalVotes(item.Votes)
    };
}

router.get("/items", async (req, res) => { //all the items
    try {
        const items = await Item.findAll({ include: [Vote] });
        const ranking = items.map(formatItem).sort((a, b) => b.score - a.score); //highest scores first
        res.json(ranking);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Couldn't load items" });
    }
});

router.get("/items/:id", async (req, res) => { //locking in on one item
    try {
        const item = await Item.findByPk(req.params.id, { include: [Vote] });
        if (!item) {
            return res.status(404).json({ error: "Item not found" }); //no matches to the primary key
        }

        const userIds = item.Votes.map(vote => vote.userId); //if they voted, grab their id
        const users = await User.findAll({ //finding the user based on the id
            where: { id: userIds },
            attributes: ["id", "username"]
        });

        const usernames = {};
        for (const user of users) {
            usernames[user.id] = user.username;
        }
        const reviews = item.Votes.map(vote => ({ //turning that info above into its own object for each review
            id: vote.id,
            value: vote.value,
            comment: vote.comment,
            username: usernames[vote.userId]
        })).sort((a, b) => b.id - a.id); // most recent reviews first ofc
        res.json({ ...formatItem(item), reviews }); //adds the formatted item info along with the reviews
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Couldn't load item" });
    }
});

export default router;