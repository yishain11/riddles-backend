import { MongoClient, ServerApiVersion } from "mongodb"
import { defualtRiddles } from "../data/riddles.js"

const { MONGO_PASS, MONGO_USERNAME, MONGO_URL } = process.env
const uri = `mongodb+srv://${MONGO_USERNAME}:${MONGO_PASS}${MONGO_URL}`;

let client;

/**
 * Create and connect MongoDB client if not already connected.
 */
async function createClient() {
    try {
        if (!client) {
            client = new MongoClient(uri, {
                serverApi: {
                    version: ServerApiVersion.v1,
                    strict: true,
                    deprecationErrors: true,
                }
            });
            console.log("MongoClient instance created");
        }

        if (!client.topology || !client.topology.isConnected()) {
            await client.connect();
            console.log("MongoDB connected");
        }
    } catch (err) {
        console.error("Error in createClient:", err.message);
        throw err;
    }
}

/**
 * Get all riddles from DB.
 */
export async function getRiddles() {
    console.log("getRiddles called");
    try {
        await createClient();
        const collection = client.db("riddlesDB").collection("riddles");
        console.log("Fetching riddles from DB");
        const res = await collection.find().toArray();
        console.log(`Fetched ${res.length} riddles`);
        return res;
    } catch (err) {
        console.error("Error in getRiddles:", err.message);
        throw err;
    } finally {
        await client.close();
        console.log("MongoDB connection closed (getRiddles)");
    }
}

/**
 * Delete a riddle by id.
 * @param {string} id - Riddle id to delete.
 */
export async function deleteRiddle(id) {
    console.log(`deleteRiddle called for id: ${id}`);
    try {
        await createClient();
        const collection = client.db("riddlesDB").collection("riddles");
        console.log(`Deleting riddle with id: ${id}`);
        const res = await collection.deleteOne({ id });
        console.log(`Delete result: ${res.deletedCount}`);
        return res;
    } catch (err) {
        console.error("Error in deleteRiddle:", err.message);
        throw err;
    } finally {
        await client.close();
        console.log("MongoDB connection closed (deleteRiddle)");
    }
}

/**
 * Delete all riddles from DB.
 */
export async function deleteRiddles() {
    console.log("deleteRiddles called (delete all)");
    try {
        await createClient();
        const collection = client.db("riddlesDB").collection("riddles");
        console.log("Deleting all riddles");
        const res = await collection.deleteMany({});
        console.log(`Deleted ${res.deletedCount} riddles`);
        return res;
    } catch (err) {
        console.error("Error in deleteRiddles:", err.message);
        throw err;
    } finally {
        await client.close();
        console.log("MongoDB connection closed (deleteRiddles)");
    }
}

/**
 * Insert a new riddle.
 * @param {object} riddle - Riddle object to insert.
 */
export async function createRiddle(riddle) {
    console.log("createRiddle called");
    try {
        await createClient();
        const collection = client.db("riddlesDB").collection("riddles");
        console.log("Inserting new riddle:", riddle);
        const res = await collection.insertOne(riddle);
        console.log(`Inserted riddle with id: ${res.insertedId}`);
        return res;
    } catch (err) {
        console.error("Error in createRiddle:", err.message);
        throw err;
    } finally {
        await client.close();
        console.log("MongoDB connection closed (createRiddle)");
    }
}

/**
 * Update a riddle by id.
 * @param {string} id - Riddle id to update.
 * @param {object} update - Update object.
 */
export async function updateRiddle(id, update) {
    console.log(`updateRiddle called for id: ${id}`);
    try {
        await createClient();
        const collection = client.db("riddlesDB").collection("riddles");
        console.log(`Updating riddle with id: ${id}, update:`, update);
        const res = await collection.updateOne({ id }, { $set: update });
        console.log(`Update result: matched=${res.matchedCount}, modified=${res.modifiedCount}`);
        return res;
    } catch (err) {
        console.error("Error in updateRiddle:", err.message);
        throw err;
    } finally {
        await client.close();
        console.log("MongoDB connection closed (updateRiddle)");
    }
}

/**
 * Load default riddles into DB.
 */
export async function loadDefaultRiddles() {
    console.log("loadDefaultRiddles called");
    try {
        await createClient();
        const collection = client.db("riddlesDB").collection("riddles");
        console.log(`Inserting ${defualtRiddles.length} default riddles`);
        const res = await collection.insertMany(defualtRiddles);
        console.log(`Inserted ${res.insertedCount} riddles`);
        console.log(`finished loading init data`);
        return res.ops || [];
    } catch (err) {
        console.error("Error in loadDefaultRiddles:", err.message);
        throw err;
    } finally {
        await client.close();
        console.log("MongoDB connection closed (loadDefaultRiddles)");
    }
}