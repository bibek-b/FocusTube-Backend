
import mongoose from "mongoose";
import { connectDatabase } from "../config/database";
import { TopicModel } from "../models/Topic";

const topics = [
  {
    id: "guitar",
    name: "Guitar",
    category: "Music",
    enabled: true,
  },
  {
    id: "music-theory",
    name: "Music Theory",
    category: "Music",
    enabled: true,
  },
//   {
//     id: "music-production",
//     name: "Music Production",
//     category: "Music",
//     enabled: false,
//   },
//   {
//     id: "mathematics",
//     name: "Mathematics",
//     category: "Education",
//     enabled: true,
//   },
  {
    id: "science",
    name: "Science",
    category: "Education",
    enabled: true,
  },
  {
    id: "programming",
    name: "Programming",
    category: "Education",
    enabled: true,
  },
  {
    id: "software-engineering",
    name: "Software Engineering",
    category: "Technology",
    enabled: true,
  },
//   {
//     id: "system-design",
//     name: "System Design",
//     category: "Technology",
//     enabled: false,
//   },
];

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
