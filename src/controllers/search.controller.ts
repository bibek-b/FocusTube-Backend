
import { RequestHandler } from "express";

import { TopicModel } from "../models/Topic";
import { UsageModel } from "../models/Usage";

import { DAILY_SEARCH_LIMIT } from "../config/constants";
import { getKathmanduDate } from "../utils/kathmanduDate";
import { ApiError } from "../utils/apiError";

import { findBestVideo, isTopicQueryAllowed } from "../services/youtube.service";

// Check whether a MongoDB error is a duplicate-key error.
function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

// Atomically consume one successful search.
async function incrementUsage(
  topicId: string,
  date: string
): Promise<number> {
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
      { upsert: true }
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
      used: { $lt: DAILY_SEARCH_LIMIT },
    },
    {
      $inc: { used: 1 },
    },
    {
      new: true,
    }
  )
    .select("used -_id")
    .lean();

  if (!usage) {
    throw new ApiError(
      429,
      "DAILY_LIMIT_REACHED",
      "You have reached the daily search limit for this topic"
    );
  }

  return usage.used;
}

// POST /api/search
export const searchVideo: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { topicId, query } = req.body ?? {};

    // 1. Validate input.
    if (
      typeof topicId !== "string" ||
      typeof query !== "string" ||
      !topicId.trim() ||
      !query.trim() ||
      query.trim().length > 100
    ) {
      throw new ApiError(
        400,
        "INVALID_SEARCH",
        "A valid topicId and query are required. Query must not exceed 100 characters."
      );
    }

    const validTopicId = topicId.trim();
    const validQuery = query.trim();

    // 2. Check whether the topic exists and is enabled.
    const topic = await TopicModel.findOne({
      id: validTopicId,
    }).lean();

    if (!topic || !topic.enabled) {
      throw new ApiError(
        403,
        "TOPIC_NOT_ALLOWED",
        "This topic is not enabled"
      );
    }

    // 3. Check whether the query matches the selected topic.
    // The YouTube service contains the keyword matching rules.
    // This check runs before making external API requests.


    if (!isTopicQueryAllowed(topic, validQuery)) {
      throw new ApiError(
        403,
        "TOPIC_NOT_ALLOWED",
        "This query is outside the selected topic"
      );
    }

    // 4. Check today's usage in Kathmandu timezone.
    const date = getKathmanduDate();

    const currentUsage = await UsageModel.findOne({
      topicId: validTopicId,
      date,
    })
      .select("used -_id")
      .lean();

    if ((currentUsage?.used ?? 0) >= DAILY_SEARCH_LIMIT) {
      throw new ApiError(
        429,
        "DAILY_LIMIT_REACHED",
        "You have reached the daily search limit for this topic"
      );
    }

    // 5. Search YouTube and select the best eligible video.
    const video = await findBestVideo(topic, validQuery);

    if (!video) {
      throw new ApiError(
        404,
        "NO_ELIGIBLE_VIDEO",
        "No eligible video was found for this search"
      );
    }

    // 6. Increment usage only after finding an eligible video.
    const used = await incrementUsage(validTopicId, date);

    // 7. Return the exact Flutter response structure.
    res.status(200).json({
      video,
      usage: {
        used,
        limit: DAILY_SEARCH_LIMIT,
        remaining: Math.max(0, DAILY_SEARCH_LIMIT - used),
      },
    });
  } catch (error) {
    next(error);
  }
};
