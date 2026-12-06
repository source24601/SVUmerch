// OWNER P3
import { requireAuthorization } from '../auth.js';
import express from "express";
import {Item, Vote} from "../db.js"

const voteRoutes = express.Router();

voteRoutes.post ("/api/items/:id/vote", requireAuthorization, async (req, res) => {
    const {value, comment} = req.body

    if (value !== 1 && value !== -1) {
        return res.status(400).json({error: "Vote must be 1 or -1"});
    }

    const normComment = typeof comment === "string" &&
        comment.trim() ? comment.trim() : null;

    try{
        const item = await Item.findByPk(req.params.id)

        if (!item){
            return res.status(404).json({error: "Item not found"});
        }

        const existingVote = await Vote.findOne({
            where: {
                userId:req.user.id,
                itemId: item.id,
            }
        })
        if (existingVote){
            existingVote.value = value
            existingVote.comment = normComment
            await existingVote.save()

            res.status(200).json(existingVote)

        } else{
            const newVote = await Vote.create({
                userId: req.user.id,
                itemId: item.id,
                value,
                comment: normComment
            })
            res.status(201).json(newVote)
        }

    } catch (e){
        return res.status(500).json({error: "Internal server error"});
    }

})

export default voteRoutes;

