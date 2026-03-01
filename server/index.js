require("dotenv").config();
const express = require("express");
const cors = require("cors");

const aqiRoutes = require("./routes/aqi");
const aiRoutes = require("./routes/ai");
const creditsRoutes = require("./routes/credits");
const policyRoutes = require("./routes/policy");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/aqi", aqiRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/credits", creditsRoutes);
app.use("/api/policy", policyRoutes);

app.get("/", (req, res) => res.json({ status: "AirLens server running" }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`AirLens server running on port ${PORT}`));
