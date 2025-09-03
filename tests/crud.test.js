import assert from "assert";
import {
    getRiddles,
    deleteRiddles,
    deleteRiddle,
    createRiddle,
    updateRiddle,
    loadDefaultRiddles
} from "../DAL/mongo.fns.js";

// Native Node.js test runner
import { describe, it, before, after } from "node:test";

const testRiddle = {
    id: "test-id-123",
    question: "What has keys but can't open locks?",
    answer: "A piano",
    difficulty: "easy"
};

describe("Mongo DAL CRUD operations", () => {
    before(async () => {
        await deleteRiddles();
        await loadDefaultRiddles();
    });

    after(async () => {
        await deleteRiddles();
    });

    it("createRiddle should insert a new riddle", async () => {
        const result = await createRiddle(testRiddle);
        assert.ok(result.insertedId, "insertedId should be defined");
        const riddles = await getRiddles();
        const found = riddles.find(r => r.id === testRiddle.id);
        assert.ok(found, "Inserted riddle should be found");
        assert.strictEqual(found.question, testRiddle.question);
    });

    it("getRiddles should return all riddles", async () => {
        const riddles = await getRiddles();
        assert.ok(Array.isArray(riddles), "Result should be an array");
        assert.ok(riddles.length > 0, "Should have at least one riddle");
    });

    it("updateRiddle should update an existing riddle", async () => {
        const update = { answer: "A keyboard" };
        const result = await updateRiddle(testRiddle.id, update);
        assert.strictEqual(result.matchedCount, 1, "Should match one riddle");
        assert.strictEqual(result.modifiedCount, 1, "Should modify one riddle");
        const riddles = await getRiddles();
        const updated = riddles.find(r => r.id === testRiddle.id);
        assert.strictEqual(updated.answer, "A keyboard");
    });

    it("deleteRiddle should remove a riddle by id", async () => {
        const result = await deleteRiddle(testRiddle.id);
        assert.strictEqual(result.deletedCount, 1, "Should delete one riddle");
        const riddles = await getRiddles();
        const found = riddles.find(r => r.id === testRiddle.id);
        assert.strictEqual(found, undefined, "Deleted riddle should not be found");
    });

    it("deleteRiddles should remove all riddles", async () => {
        await createRiddle({ id: "temp-id", question: "Temp?", answer: "Temp", difficulty: "easy" });
        const result = await deleteRiddles();
        assert.ok(result.deletedCount > 0, "Should delete at least one riddle");
        const riddles = await getRiddles();
        assert.strictEqual(riddles.length, 0, "All riddles should be deleted");
    });

    it("loadDefaultRiddles should insert default riddles", async () => {
        await deleteRiddles();
        await loadDefaultRiddles();
        const riddles = await getRiddles();
        assert.ok(riddles.length > 0, "Default riddles should be loaded");
    });

    // --- Negative tests ---

    it("createRiddle should fail with missing fields", async () => {
        let threw = false;
        try {
            await createRiddle({});
        } catch (e) {
            threw = true;
        }
        assert.ok(threw, "Should throw with missing fields");
    });

    it("createRiddle should fail with wrong type", async () => {
        let threw1 = false, threw2 = false;
        try {
            await createRiddle("not-an-object");
        } catch (e) {
            threw1 = true;
        }
        try {
            await createRiddle(null);
        } catch (e) {
            threw2 = true;
        }
        assert.ok(threw1, "Should throw with string input");
        assert.ok(threw2, "Should throw with null input");
    });

    it("updateRiddle should fail with non-existent id", async () => {
        const result = await updateRiddle("non-existent-id", { answer: "Nothing" });
        assert.strictEqual(result.matchedCount, 0, "Should not match any riddle");
        assert.strictEqual(result.modifiedCount, 0, "Should not modify any riddle");
    });

    it("updateRiddle should fail with invalid update object", async () => {
        let threw1 = false, threw2 = false;
        try {
            await updateRiddle("some-id", null);
        } catch (e) {
            threw1 = true;
        }
        try {
            await updateRiddle("some-id", "not-an-object");
        } catch (e) {
            threw2 = true;
        }
        assert.ok(threw1, "Should throw with null update");
        assert.ok(threw2, "Should throw with string update");
    });

    it("deleteRiddle should not delete if id does not exist", async () => {
        const result = await deleteRiddle("non-existent-id");
        assert.strictEqual(result.deletedCount, 0, "Should not delete any riddle");
    });

    it("getRiddles should return empty array if DB is empty", async () => {
        await deleteRiddles();
        const riddles = await getRiddles();
        assert.ok(Array.isArray(riddles), "Result should be an array");
        assert.strictEqual(riddles.length, 0, "Should be empty array");
    });
});