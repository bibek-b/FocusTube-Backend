
import { Schema, model, models } from "mongoose";

export interface ITopic {
  id: string;
  name: string;
  category: string;
  enabled: boolean;
  keywords?: string[];
}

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

export const TopicModel =
  models.Topic || model<ITopic>("Topic", topicSchema);
