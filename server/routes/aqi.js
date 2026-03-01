const express = require("express");
const axios = require("axios");
const router = express.Router();

// Bengaluru station coordinates
const BENGALURU_COORDS = { lat: 12.9716, lng: 77.5946 };

// GET /api/aqi/live - fetch live AQI for Bengaluru from OpenAQ
router.get("/live", async (req, res) => {
  try {
    const response = await axios.get("https://api.openaq.org/v3/locations", {
      params: {
        coordinates: `${BENGALURU_COORDS.lat},${BENGALURU_COORDS.lng}`,
        radius: 25000,
        limit: 10,
        order_by: "distance",
      },
      headers: { "X-API-Key": process.env.OPENAQ_API_KEY || "" },
    });

    const stations = response.data.results || [];

    // Map to clean format
    const cleaned = stations.map((s) => ({
      id: s.id,
      name: s.name,
      city: s.locality || "Bengaluru",
      coordinates: s.coordinates,
      distance: s.distance,
      sensors: s.sensors || [],
      lastUpdated: s.datetimeLast?.utc || null,
    }));

    res.json({ success: true, stations: cleaned, count: cleaned.length });
  } catch (err) {
    console.error("OpenAQ error:", err.message);
    // Return mock data if API fails - useful for demo
    res.json({ success: true, stations: getMockStations(), mock: true });
  }
});

// GET /api/aqi/measurements - get latest measurements
router.get("/measurements", async (req, res) => {
  try {
    const response = await axios.get("https://api.openaq.org/v3/measurements", {
      params: {
        coordinates: `${BENGALURU_COORDS.lat},${BENGALURU_COORDS.lng}`,
        radius: 25000,
        parameters_id: "2,1,3", // pm25, pm10, so2
        limit: 20,
        order_by: "datetime",
        sort_order: "desc",
      },
      headers: { "X-API-Key": process.env.OPENAQ_API_KEY || "" },
    });

    res.json({ success: true, measurements: response.data.results || [] });
  } catch (err) {
    console.error("OpenAQ measurements error:", err.message);
    res.json({ success: true, measurements: getMockMeasurements(), mock: true });
  }
});

// Mock data for demo when API is unavailable
function getMockStations() {
  return [
    { id: 1, name: "RVCE Area", city: "Bengaluru", distance: 1200, lastUpdated: new Date().toISOString() },
    { id: 2, name: "Rajajinagar", city: "Bengaluru", distance: 3400, lastUpdated: new Date().toISOString() },
    { id: 3, name: "Peenya Industrial", city: "Bengaluru", distance: 5200, lastUpdated: new Date().toISOString() },
  ];
}

function getMockMeasurements() {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const hour = new Date(now - i * 3600000);
    const baseAqi = 70 + Math.sin(i * 0.5) * 20 + (i > 6 ? 60 : 0);
    return {
      parameter: "pm25",
      value: Math.round(baseAqi + Math.random() * 15),
      unit: "µg/m³",
      datetime: { utc: hour.toISOString() },
      location: "RNSIT Area",
    };
  }).reverse();
}

module.exports = router;
