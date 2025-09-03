import { Router } from "express"
import {
    getRiddles,
    deleteRiddles,
    deleteRiddle,
    createRiddle,
    updateRiddle,
    loadDefaultRiddles
} from "../DAL/mongo.fns.js"

export const router = Router()

/**
 * Load default riddles into DB.
 * GET /api/loadRiddles
 */
router.get('/loadRiddles', async (req, res) => {
    console.log(`Got req to load init riddles`);
    try {
        const riddles = await loadDefaultRiddles();
        console.log(`Returning ${riddles?.length || 0} from riddles db`);
        res.status(200).json({ res: riddles }).end();
    } catch (error) {
        console.error("Error in /loadRiddles:", error.message);
        res.status(500).json({ error: "Failed to load riddles" });
    }
});

/**
 * Get all riddles.
 * GET /api/get/riddles
 */
router.get('/get/riddles', async (req, res) => {
    console.log(`Got req to GET all riddles`);
    try {
        const riddles = await getRiddles();
        console.log(`Returning ${riddles.length} from riddles db`);
        res.status(200).json({ res: riddles }).end();
    } catch (error) {
        console.error("Error in /get/riddles:", error.message);
        res.status(500).json({ error: "Failed to get riddles" });
    }
});

/**
 * Delete all riddles.
 * DELETE /api/delete/riddles
 */
router.delete('/delete/riddles', async (req, res) => {
    console.log(`Got req to DELETE all riddles`);
    try {
        const result = await deleteRiddles();
        console.log(`Deleted all riddles, count: ${result.deletedCount}`);
        res.status(200).json({ res: `Deleted all riddles successfully`, count: result.deletedCount }).end();
    } catch (error) {
        console.error("Error in /delete/riddles:", error.message);
        res.status(400).json({ res: `Error in deleting riddles, not complete` });
    }
});

/**
 * Delete a riddle by id.
 * DELETE /api/delete/riddle/:id
 */
router.delete('/delete/riddle/:id', async (req, res) => {
    const { id } = req.params;
    console.log(`Got req to DELETE riddle with id: ${id}`);
    try {
        const result = await deleteRiddle(id);
        if (result.deletedCount === 1) {
            console.log(`Deleted riddle with id: ${id}`);
            res.status(200).json({ res: `Deleted riddle with id: ${id}` }).end();
        } else {
            console.log(`No riddle found with id: ${id}`);
            res.status(404).json({ res: `No riddle found with id: ${id}` });
        }
    } catch (error) {
        console.error("Error in /delete/riddle/:id:", error.message);
        res.status(400).json({ res: `Error deleting riddle with id: ${id}` });
    }
});

/**
 * Create a new riddle.
 * POST /api/create/riddle
 * Body: { riddle: { ... } }
 */
router.post('/create/riddle', async (req, res) => {
    console.log("Got req to CREATE riddle");
    const riddle = req.body.riddle;
    if (!riddle) {
        console.log("No riddle provided in request body");
        return res.status(400).json({ error: "No riddle provided" });
    }
    try {
        const result = await createRiddle(riddle);
        console.log(`Created riddle with id: ${result.insertedId}`);
        res.status(201).json({ res: `Created riddle`, id: result.insertedId }).end();
    } catch (error) {
        console.error("Error in /create/riddle:", error.message);
        res.status(500).json({ error: "Failed to create riddle" });
    }
});

/**
 * Update a riddle by id.
 * PUT /api/update/riddle/:id
 * Body: { update: { ... } }
 */
router.put('/update/riddle/:id', async (req, res) => {
    const { id } = req.params;
    const update = req.body.update;
    console.log(`Got req to UPDATE riddle with id: ${id}`);
    if (!update) {
        console.log("No update object provided in request body");
        return res.status(400).json({ error: "No update object provided" });
    }
    try {
        const result = await updateRiddle(id, update);
        if (result.matchedCount === 1) {
            console.log(`Updated riddle with id: ${id}`);
            res.status(200).json({ res: `Updated riddle with id: ${id}` }).end();
        } else {
            console.log(`No riddle found with id: ${id}`);
            res.status(404).json({ res: `No riddle found with id: ${id}` });
        }
    } catch (error) {
        console.error("Error in /update/riddle/:id:", error.message);
        res.status(500).json({ error: "Failed to update riddle" });
    }
});