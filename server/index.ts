import { createServer } from "http";
import app from "./app";
import { setupVite, serveStatic, log } from "./vite";

const server = createServer(app);

if (app.get("env") === "development") {
  await setupVite(app, server);
} else {
  serveStatic(app);
}

const port = Number(process.env.PORT) || 5001;
server.listen(port, "0.0.0.0", () => {
  log(`Server is running at http://localhost:${port}`);
});
