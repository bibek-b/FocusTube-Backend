
import { Schema, model, models, Model } from "mongoose";
import { ITopic } from "../types/types";



const topicSchema = new Schema<ITopic>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    enabled: {
      type: Boolean,
      default: true,
    },

    keywords: {
      type: [String],
      default: undefined,
    },
  },
  {
    versionKey: false,
    id: false,
  }
);

export const TopicModel: Model<ITopic> =
  (models.Topic as Model<ITopic>) ||
  model<ITopic>("Topic", topicSchema);
