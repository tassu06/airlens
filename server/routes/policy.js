const express = require("express");
const multer  = require("multer");
const router  = express.Router();

let Anthropic, pdfParse;
try { Anthropic = require("@anthropic-ai/sdk"); } catch { Anthropic = null; }
try { pdfParse  = require("pdf-parse");         } catch { pdfParse  = null; }

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const getClient = () => {
  if (!Anthropic || !process.env.ANTHROPIC_API_KEY) return null;
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
};

// ── Detailed mock results keyed by policy name ───────────────────────────────
function mockResult(policyName) {
  const profiles = {
    "BBMP Clean Air Policy 2024": {
      overallScore: 61,
      verdict: "Partially Effective",
      summary: "The policy addresses vehicle emissions well but significantly underweights stationary combustion sources — the primary driver of AQI spikes in Bengaluru's study zones.",
      scores: { pollutantTargeting: 72, enforcementTiming: 38, sourceCoverage: 45, measurableImpact: 84 },
      keyFindings: [
        "Odd-even vehicle policy reduced vehicle-linked AQI by approximately 8% in monitored corridors.",
        "63% of recorded AQI spikes originate from diesel generators and solid fuel combustion — sources not covered by this policy.",
        "Enforcement timing (7–10am, 5–8pm) misses the 3–7pm generator-heavy window that causes the largest spikes.",
      ],
      gaps: [
        "No provisions for diesel generator regulation in commercial or institutional zones.",
        "Construction dust controls lack measurable compliance metrics.",
      ],
      recommendations: [
        "Expand policy scope to include institutional generator usage — mandatory grid-first scheduling during grid availability hours.",
        "Shift enforcement windows to 2–8pm to capture the stationary combustion peak.",
        "Introduce a real-time AQI threshold trigger: automatic enforcement escalation when AQI exceeds 150.",
      ],
    },
    "RNSIT Campus Sustainability Policy": {
      overallScore: 74,
      verdict: "Effective",
      summary: "The campus policy shows strong intent and covers most major source categories, but lacks measurable enforcement mechanisms and clear consequence structures for non-compliance.",
      scores: { pollutantTargeting: 80, enforcementTiming: 65, sourceCoverage: 78, measurableImpact: 58 },
      keyFindings: [
        "Solar panel and EV infrastructure commitments are well-aligned with campus emission reduction goals.",
        "50% diesel generator reduction target is ambitious but has no enforcement pathway or monitoring mechanism.",
        "Annual audit cycle is too infrequent — monthly zone-level AQI tracking would improve measurability.",
      ],
      gaps: [
        "No penalty structure for departments that exceed generator usage norms.",
        "Waste burning and open-fire incidents are not addressed.",
      ],
      recommendations: [
        "Integrate AirLens-style behaviour logging as the official monitoring mechanism for the sustainability audit.",
        "Add a department-level Green Credit system to create positive enforcement incentives.",
        "Define specific AQI targets per zone rather than broad carbon footprint reduction percentages.",
      ],
    },
    "KSPCB Air Quality Guidelines 2023": {
      overallScore: 68,
      verdict: "Partially Effective",
      summary: "KSPCB guidelines set technically sound standards but rely heavily on industry self-reporting and lack hyperlocal institutional coverage — leaving campuses and commercial zones unregulated.",
      scores: { pollutantTargeting: 76, enforcementTiming: 55, sourceCoverage: 52, measurableImpact: 70 },
      keyFindings: [
        "CEMS requirements apply only to large industries — medium commercial generators and institutional sources are unmonitored.",
        "800 kVA scrubber threshold excludes the majority of campus-scale generators (typically 200–600 kVA).",
        "25-station monitoring network is insufficient for a city of Bengaluru's size — hyperlocal spikes go undetected.",
      ],
      gaps: [
        "No provisions for sub-800 kVA generator emissions in institutional settings.",
        "Action plan trigger at AQI 200 is too high — health impacts begin at AQI 101.",
      ],
      recommendations: [
        "Lower scrubber mandate threshold from 800 kVA to 200 kVA to capture institutional generators.",
        "Introduce campus-level ambient monitoring requirements for educational institutions above 500 students.",
        "Reduce action plan trigger to AQI 150 to align with WHO interim guidelines.",
      ],
    },
  };

  // Generic fallback for unknown policy names
  return profiles[policyName] || {
    overallScore: 58,
    verdict: "Partially Effective",
    summary: "This policy contains relevant provisions but has gaps in source coverage and enforcement timing that reduce its real-world effectiveness against Bengaluru's primary pollution drivers.",
    scores: { pollutantTargeting: 65, enforcementTiming: 48, sourceCoverage: 55, measurableImpact: 60 },
    keyFindings: [
      "Policy targets key pollutants but misses stationary combustion sources that drive 60%+ of campus-level spikes.",
      "Enforcement windows do not align with peak generator and vehicle activity hours (3–7pm).",
      "No measurable compliance tracking mechanism is defined.",
    ],
    gaps: ["Institutional generator regulation absent.", "No real-time AQI trigger for escalation."],
    recommendations: [
      "Add diesel generator usage scheduling requirements for all institutional entities.",
      "Define zone-level AQI targets with automatic escalation at threshold breaches.",
      "Introduce monthly compliance reporting with public disclosure.",
    ],
  };
}

// ── POST /api/policy/analyze (PDF upload) ────────────────────────────────────
router.post("/analyze", upload.single("policy"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No PDF file uploaded" });

  const filename = req.file.originalname;
  const client   = getClient();

  // Extract text if pdf-parse is available
  let policyText = "";
  let pages = 1;
  if (pdfParse) {
    try {
      const data = await pdfParse(req.file.buffer);
      policyText = data.text.slice(0, 8000);
      pages = data.numpages;
    } catch (e) {
      console.warn("pdf-parse failed:", e.message);
    }
  }

  // If no API or no text extracted, use mock
  if (!client || !policyText) {
    const guessedName = filename.replace(/[-_]/g, " ").replace(/\.pdf$/i, "").trim();
    return res.json({ success: true, filename, pages, analysis: { policyName: guessedName, ...mockResult(guessedName) }, mock: true });
  }

  try {
    const prompt = buildPrompt(policyText, filename);
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });
    const analysis = JSON.parse(message.content[0].text.replace(/```json|```/g, "").trim());
    res.json({ success: true, filename, pages, analysis });
  } catch (err) {
    console.warn("Policy PDF analysis fell back to mock:", err.message);
    const guessedName = filename.replace(/[-_]/g, " ").replace(/\.pdf$/i, "").trim();
    res.json({ success: true, filename, pages, analysis: { policyName: guessedName, ...mockResult(guessedName) }, mock: true });
  }
});

// ── POST /api/policy/analyze-text ────────────────────────────────────────────
router.post("/analyze-text", async (req, res) => {
  const { policyText, policyName } = req.body;
  if (!policyText) return res.status(400).json({ error: "policyText required" });

  const client = getClient();
  if (!client) return res.json({ success: true, analysis: { policyName, ...mockResult(policyName) }, mock: true });

  try {
    const prompt = buildPrompt(policyText.slice(0, 6000), policyName);
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    const analysis = JSON.parse(message.content[0].text.replace(/```json|```/g, "").trim());
    res.json({ success: true, analysis });
  } catch (err) {
    console.warn("Policy text analysis fell back to mock:", err.message);
    res.json({ success: true, analysis: { policyName, ...mockResult(policyName) }, mock: true });
  }
});

function buildPrompt(text, name) {
  return `You are AirLens Policy Analyser. Score this air quality policy for effectiveness in Bengaluru, India.

Policy: ${name}
Text: ${text}

Bengaluru's main pollution sources: diesel generators (3–9pm), vehicle emissions (8–10am, 5–8pm), construction dust, solid fuel burning.

Respond ONLY with JSON:
{
  "policyName": "${name}",
  "overallScore": 0-100,
  "verdict": "Highly Effective/Effective/Partially Effective/Ineffective",
  "scores": { "pollutantTargeting": 0-100, "enforcementTiming": 0-100, "sourceCoverage": 0-100, "measurableImpact": 0-100 },
  "keyFindings": ["finding 1", "finding 2", "finding 3"],
  "gaps": ["gap 1", "gap 2"],
  "recommendations": ["rec 1", "rec 2", "rec 3"],
  "summary": "2-3 sentence assessment"
}`;
}

module.exports = router;
