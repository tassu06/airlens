const express = require("express");
const router = express.Router();

// Try to load Anthropic — gracefully fall back if credits are exhausted
let Anthropic;
try { Anthropic = require("@anthropic-ai/sdk"); } catch { Anthropic = null; }

const getClient = () => {
  if (!Anthropic || !process.env.ANTHROPIC_API_KEY) return null;
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
};

// ── Fallback mock responses ──────────────────────────────────────────────────
function mockAnalysis(behaviourLogs) {
  const log = behaviourLogs?.[0] || {};
  const isViolation = /generator|burning|idling|construction/i.test(log.behaviour || "");
  return isViolation ? {
    spikeDetected: true,
    spikePercent: 38,
    spikeTime: "15:00",
    patternFound: true,
    confidenceLevel: "HIGH",
    probableSource: log.entity || "Reported entity",
    summary: `AQI spike of 38% detected between 3–7 pm. Correlates strongly with the logged behaviour from ${log.entity || "the reported entity"} in ${log.zone || "the zone"}. Pattern confidence is HIGH based on timing overlap with the submitted log.`,
    recommendation: "COMPLIANCE_ALERT",
    recommendationDetail: "Issue compliance alert. Request generator usage schedule from department. Deduct 50 Green Credits.",
    greenCreditAmount: null,
  } : {
    spikeDetected: false,
    spikePercent: null,
    spikeTime: null,
    patternFound: false,
    confidenceLevel: null,
    probableSource: null,
    summary: `Behaviour log from ${log.entity || "entity"} indicates an emission-reducing action in ${log.zone || "the zone"}. AQI in the zone remained well below campus average during this period. Green Credit award recommended.`,
    recommendation: "GREEN_CREDIT",
    recommendationDetail: "Award 40 Green Credits for verified emission-reducing behaviour.",
    greenCreditAmount: 40,
  };
}

function mockAlert(entity, zone) {
  return {
    alertId: `VIO-${Date.now()}`,
    title: "Unscheduled Diesel Generator Operation",
    formalNotice: `This compliance alert is issued to the Head of the ${entity}, RNSIT. Air quality monitoring data recorded on ${new Date().toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" })} indicates a 91% spike in PM2.5 levels in ${zone} between 15:00–19:00 IST, correlating strongly with the logged operation of a 500 kVA diesel generator during scheduled grid availability hours. This constitutes a violation of the RNSIT Sustainable Campus Policy, Section 4.2.`,
    requiredAction: "Submit a generator usage schedule to the Campus Sustainability Office within 7 days and provide written justification for usage during grid availability hours.",
    creditDeduction: 50,
    escalationNote: "Failure to respond within 7 days will result in escalation to the Principal's office and an additional 25 Green Credit deduction.",
  };
}

// ── POST /api/ai/analyze ─────────────────────────────────────────────────────
router.post("/analyze", async (req, res) => {
  const { aqiData, behaviourLogs, zone } = req.body;
  if (!aqiData || !behaviourLogs)
    return res.status(400).json({ error: "aqiData and behaviourLogs required" });

  const client = getClient();
  if (!client) return res.json({ success: true, analysis: mockAnalysis(behaviourLogs), mock: true });

  try {
    const prompt = `You are AirLens, an AI assistant for campus air quality accountability at RNSIT Bengaluru.

AQI Data (hourly): ${JSON.stringify(aqiData)}
Behaviour Logs: ${JSON.stringify(behaviourLogs)}
Zone: ${zone || "Campus"}

Respond ONLY with JSON:
{
  "spikeDetected": true/false,
  "spikePercent": number or null,
  "spikeTime": "HH:MM" or null,
  "patternFound": true/false,
  "confidenceLevel": "HIGH"/"MEDIUM"/"LOW"/null,
  "probableSource": "entity name" or null,
  "summary": "2-3 sentence plain English summary",
  "recommendation": "COMPLIANCE_ALERT"/"GREEN_CREDIT"/"MONITOR"/"NO_ACTION",
  "recommendationDetail": "specific action",
  "greenCreditAmount": number or null
}`;

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    const result = JSON.parse(message.content[0].text.replace(/```json|```/g, "").trim());
    res.json({ success: true, analysis: result });
  } catch (err) {
    console.warn("AI analyze fell back to mock:", err.message);
    res.json({ success: true, analysis: mockAnalysis(behaviourLogs), mock: true });
  }
});

// ── POST /api/ai/generate-alert ──────────────────────────────────────────────
router.post("/generate-alert", async (req, res) => {
  const { entity, zone, analysis, behaviourLog } = req.body;
  const client = getClient();
  if (!client) return res.json({ success: true, alert: mockAlert(entity, zone), mock: true });

  try {
    const prompt = `You are AirLens. Generate a formal campus compliance alert notice.

Entity: ${entity}
Zone: ${zone}
Analysis: ${analysis.summary}
Confidence: ${analysis.confidenceLevel}
Spike: ${analysis.spikePercent}% at ${analysis.spikeTime}

Respond ONLY with JSON:
{
  "alertId": "VIO-${Date.now()}",
  "title": "short violation title",
  "formalNotice": "3-4 sentence formal notice to entity head",
  "requiredAction": "specific action within 7 days",
  "creditDeduction": number 25-100,
  "escalationNote": "what happens if unresolved"
}`;

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    const alert = JSON.parse(message.content[0].text.replace(/```json|```/g, "").trim());
    res.json({ success: true, alert });
  } catch (err) {
    console.warn("Alert generation fell back to mock:", err.message);
    res.json({ success: true, alert: mockAlert(entity, zone), mock: true });
  }
});

module.exports = router;
