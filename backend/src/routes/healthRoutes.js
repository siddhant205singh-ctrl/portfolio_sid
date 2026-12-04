import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (_req, res) => {
  const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: "ok",
    uptimeSeconds: Math.round(process.uptime()),
    database: dbStates[readyState] || "unknown",
    timestamp: new Date().toISOString(),
  });
});

export default router;
