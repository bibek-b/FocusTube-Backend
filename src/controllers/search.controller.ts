import { RequestHandler } from "express";

import { TopicModel } from "../models/Topic";
import { UsageModel } from "../models/Usage";

import { DAILY_SEARCH_LIMIT } from "../config/constants";
import { getKathmanduDate } from "../utils/kathmanduDate";
import { ApiError } from "../utils/apiError";
import isTopicQueryAllowed from "../utils/youtube-service/isTopicQueryAllowed";
import { findBestVideo } from "../services/youtube.service";
import { incrementUsage } from "../utils/search-controller/incrementUsage";

// POST /api/search
export const searchVideo: RequestHandler = async (req, res, next) => {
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
        "A valid topicId and query are required. Query must not exceed 100 characters.",
      );
    }

    const validTopicId = topicId.trim();
    const validQuery = query.trim();

    // 2. Check whether the topic exists and is enabled.
    const topic = await TopicModel.findOne({
      id: validTopicId,
    }).lean();

    if (!topic || !topic.enabled) {
      throw new ApiError(403, "TOPIC_NOT_ALLOWED", "This topic is not enabled");
    }

    // 3. Check whether the query matches the selected topic.
    // The YouTube service contains the keyword matching rules.
    // This check runs before making external API requests.

    if (!isTopicQueryAllowed(topic, validQuery)) {
      throw new ApiError(
        403,
        "TOPIC_NOT_ALLOWED",
        "This query is outside the selected topic",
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
        "You have reached the daily search limit for this topic",
      );
    }

    // 5. Search YouTube and select the best eligible video.
    const video = await findBestVideo(topic, validQuery);

    if (!video) {
      throw new ApiError(
        404,
        "NO_ELIGIBLE_VIDEO",
        "No eligible video was found for this search",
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
