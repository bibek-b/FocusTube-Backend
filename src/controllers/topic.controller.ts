
import { RequestHandler } from "express";
import { TopicModel } from "../models/Topic";
import { ApiError } from "../utils/apiError";

// GET /api/topics
export const getTopics: RequestHandler = async (
  _req,
  res,
  next
) => {
  try {
    const topics = await TopicModel.find()
      .select("id name category enabled -_id")
      .sort({ category: 1, name: 1 })
      .lean();

    res.json({ topics });
  } catch (error) {
    next(error);
  }
};

// PUT /api/topics/:topicId
export const updateTopic: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    const { topicId } = req.params;
    const { enabled } = req.body ?? {};

    if (typeof enabled !== "boolean") {
      throw new ApiError(
        400,
        "INVALID_SEARCH",
        "The enabled field must be a boolean"
      );
    }

    const topic = await TopicModel.findOneAndUpdate(
      { id: topicId },
      { $set: { enabled } },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("id name category enabled -_id")
      .lean();

    if (!topic) {
      throw new ApiError(
        404,
        "NOT_FOUND",
        "Topic not found"
      );
    }

    res.json({ topic });
  } catch (error) {
    next(error);
  }
};
