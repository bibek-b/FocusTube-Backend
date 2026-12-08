
import express from "express";
import cors from "cors";

import topicRoutes from "./routes/topic.routes";
import usageRoutes from "./routes/usage.routes";
import searchRoutes from "./routes/search.routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.use("/api/topics", topicRoutes);
app.use("/api/usage", usageRoutes);
app.use("/api/search", searchRoutes);

// Handle unknown endpoints.
app.use((_req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Endpoint not found",
    },
  });
});

// Central error handler.
app.use(errorHandler);

export default app;
