const express = require("express");
const router = express.Router();

// In-memory store (replace with DB in production)
let entities = [
  { id: 1, name: "Computer Science Dept", zone: "CS Block", credits: 640, alerts: 0, logs: 18 },
  { id: 2, name: "Research & Innovation Lab", zone: "Research Block", credits: 520, alerts: 0, logs: 12 },
  { id: 3, name: "Girls Hostel Block A", zone: "Hostel Zone", credits: 410, alerts: 0, logs: 9 },
  { id: 4, name: "Chemistry Department", zone: "Science Block", credits: 290, alerts: 1, logs: 7 },
  { id: 5, name: "Mechanical Engineering Dept", zone: "Mech Block", credits: 80, alerts: 5, logs: 4 },
  { id: 6, name: "Campus Parking Lot", zone: "Parking Zone", credits: 120, alerts: 3, logs: 2 },
  { id: 7, name: "Boys Hostel Block B", zone: "Hostel Zone", credits: 200, alerts: 2, logs: 5 },
  { id: 8, name: "Campus Canteen", zone: "Central Zone", credits: 310, alerts: 1, logs: 6 },
];

let behaviourLogs = [];
let violationAlerts = [];

// GET /api/credits/leaderboard
router.get("/leaderboard", (req, res) => {
  const sorted = [...entities].sort((a, b) => b.credits - a.credits);
  const violators = [...entities].sort((a, b) => b.alerts - a.alerts);
  res.json({ success: true, topPerformers: sorted, topViolators: violators });
});

// GET /api/credits/entities
router.get("/entities", (req, res) => {
  res.json({ success: true, entities });
});

// POST /api/credits/log - submit a behaviour log
router.post("/log", (req, res) => {
  const { entityId, behaviour, zone, timestamp, description } = req.body;
  if (!entityId || !behaviour) {
    return res.status(400).json({ error: "entityId and behaviour required" });
  }
  const log = {
    id: behaviourLogs.length + 1,
    entityId,
    behaviour,
    zone: zone || "Campus",
    timestamp: timestamp || new Date().toISOString(),
    description: description || "",
    status: "pending_review",
  };
  behaviourLogs.push(log);
  res.json({ success: true, log, message: "Behaviour logged. AI will analyse against AQI data." });
});

// POST /api/credits/award - award green credits to an entity
router.post("/award", (req, res) => {
  const { entityId, amount, reason } = req.body;
  const entity = entities.find((e) => e.id === entityId);
  if (!entity) return res.status(404).json({ error: "Entity not found" });

  entity.credits += amount;
  entity.logs += 1;

  res.json({
    success: true,
    message: `Awarded ${amount} Green Credits to ${entity.name}`,
    newTotal: entity.credits,
    reason,
  });
});

// POST /api/credits/deduct - deduct credits for violation
router.post("/deduct", (req, res) => {
  const { entityId, amount, alertId } = req.body;
  const entity = entities.find((e) => e.id === entityId);
  if (!entity) return res.status(404).json({ error: "Entity not found" });

  entity.credits = Math.max(0, entity.credits - amount);
  entity.alerts += 1;

  res.json({
    success: true,
    message: `Deducted ${amount} Green Credits from ${entity.name}`,
    newTotal: entity.credits,
    alertId,
  });
});

// GET /api/credits/logs - get all behaviour logs
router.get("/logs", (req, res) => {
  res.json({ success: true, logs: behaviourLogs });
});

// GET /api/credits/alerts - get all violation alerts
router.get("/alerts", (req, res) => {
  res.json({ success: true, alerts: violationAlerts });
});

// POST /api/credits/alerts - create a violation alert
router.post("/alerts", (req, res) => {
  const alert = {
    id: violationAlerts.length + 1,
    ...req.body,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  violationAlerts.push(alert);
  res.json({ success: true, alert });
});

// PATCH /api/credits/alerts/:id - approve or dismiss alert
router.patch("/alerts/:id", (req, res) => {
  const alert = violationAlerts.find((a) => a.id === parseInt(req.params.id));
  if (!alert) return res.status(404).json({ error: "Alert not found" });
  alert.status = req.body.status; // "approved" or "dismissed"
  alert.resolvedAt = new Date().toISOString();
  res.json({ success: true, alert });
});

module.exports = router;
