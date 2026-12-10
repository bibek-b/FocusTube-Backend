
import { Schema, model, models, Model } from "mongoose";
import { IUsage } from "../types/types";



const usageSchema = new Schema<IUsage>(
  {
    topicId: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    used: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    versionKey: false,
    id: false,
  }
);

// One usage document per topic per day.
usageSchema.index(
  { topicId: 1, date: 1 },
  { unique: true }
);

export const UsageModel: Model<IUsage> =
  (models.Usage as Model<IUsage>) ||
  model<IUsage>("Usage", usageSchema);
