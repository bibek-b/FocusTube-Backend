import mongoose from "mongoose";
import { connectDatabase } from "../config/database";
import { TopicModel } from "../models/Topic";
import { topics } from "../config/constants";

async function seedTopics() {
  try {
    await connectDatabase();

    const operations = topics.map((topic) => ({
      updateOne: {
        filter: { id: topic.id },
        update: {
          $setOnInsert: topic,
        },
        upsert: true,
      },
    }));

    const result = await TopicModel.bulkWrite(operations);

    console.log("Topics seeded successfully!");
    console.log(`Inserted: ${result.upsertedCount}`);
    console.log(`Already existed: ${result.matchedCount}`);
  } catch (error) {
    console.error("Topic seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedTopics();
