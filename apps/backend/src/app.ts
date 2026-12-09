import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import type { Request, Response, NextFunction } from "express";
import employeeRoutes from "./routes/employeeRoutes";
import roleRoutes from "./routes/roleRoutes";
import { clerkMiddleware } from "@clerk/express";

const frontendUrl = process.env.FRONTEND_URL;
if (!frontendUrl) {
  throw new Error("FRONTEND_URL environment variable is required");
}

const app = express();

app.use(morgan("combined"));
app.use(
  cors({
    origin: frontendUrl,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

app.use(clerkMiddleware({ authorizedParties: [frontendUrl] }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Pixell River API is running");
});

app.use("/api/v1/employees", employeeRoutes);
app.use("/api/v1/roles", roleRoutes);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Unexpected server error" });
});

export default app;