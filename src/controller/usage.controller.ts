
import { RequestHandler } from "express";
import { TopicModel } from "../models/Topic";
import { UsageModel } from "../models/Usage";
import { DAILY_SEARCH_LIMIT } from "../config/constants";
import { getKathmanduDate } from "../utils/kathmanduDate";
import { ApiError } from "../utils/apiError";

// GET /api/usage?topicId=guitar
export const getUsage: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const topicId = req.query.topicId;

    if (typeof topicId !== "string" || !topicId.trim()) {
      throw new ApiError(
        400,
        "INVALID_SEARCH",
        "A valid topicId is required"
      );
    }

    const topicExists = await TopicModel.exists({
      id: topicId,
    });

    if (!topicExists) {
      throw new ApiError(
        404,
        "NOT_FOUND",
        "Topic not found"
      );
    }

    const date = getKathmanduDate();

    const usage = await UsageModel.findOne({
      topicId,
      date,
    })
      .select("used -_id")
      .lean();

    const used = usage?.used ?? 0;

    res.json({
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
