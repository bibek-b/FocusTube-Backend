
import app from "./app";
import { env } from "./config/env";
import { connectDatabase } from "./config/database";

async function startServer() {
  try {
    await connectDatabase();

    app.listen(env.port, "0.0.0.0", () => {
      console.log(`FocusTube server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exitCode = 1;
  }
}

startServer();
