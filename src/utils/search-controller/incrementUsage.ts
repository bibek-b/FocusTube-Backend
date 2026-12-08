import { DAILY_SEARCH_LIMIT } from "../../config/constants";
import { UsageModel } from "../../models/Usage";
import { ApiError } from "../apiError";
import isDuplicateKeyError from "./isDuplicateKeyError";

// Atomically consume one successful search.
export async function incrementUsage(topicId: string, date: string): Promise<number> {
  // Ensure a document exists before performing the atomic increment.
  try {
    await UsageModel.updateOne(
      { topicId, date },
      {
        $setOnInsert: {
          topicId,
          date,
          used: 0,
        },
      },
      { upsert: true },
    );
  } catch (error) {
    // Another concurrent request may have inserted the same document.
    if (!isDuplicateKeyError(error)) {
      throw error;
    }
  }

  // Only increment if the limit has not been reached.
  const usage = await UsageModel.findOneAndUpdate(
    {
      topicId,
      date,
      used: { $lt: DAILY_SEARCH_LIMIT

       },
    },
    {
      $inc: { used: 1 },
    },
    {
      new: true,
    },
  )
    .select("used -_id")
    .lean();

  if (!usage) {
    throw new ApiError(
      429,
      "DAILY_LIMIT_REACHED",
      "You have reached the daily search limit for this topic",
    );
  }

  return usage.used;
}