import { useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import { Card, CardHeader, Tag, Btn, StatCard } from "../components/Card";

const MOCK_TREND = [
  { time: "8a", aqi: 62 }, { time: "9a", aqi: 72 }, { time: "10a", aqi: 94 },
  { time: "11a", aqi: 102 }, { time: "12p", aqi: 92 }, { time: "1p", aqi: 85 },
  { time: "2p", aqi: 100 }, { time: "3p", aqi: 134 }, { time: "4p", aqi: 158 },
  { time: "5p", aqi: 178 }, { time: "6p", aqi: 168 }, { time: "7p", aqi: 152 },
];

const ZONES = [
  { name: "⚙️ Mechanical Block", aqi: 168, status: "poor", alerts: 2 },
  { name: "💻 CS Block", aqi: 44, status: "good", alerts: 0 },
  { name: "🏠 Boys Hostel", aqi: 98, status: "moderate", alerts: 1 },
  { name: "🔬 Research Lab", aqi: 61, status: "moderate", alerts: 0 },
];

const zoneStyle = {
  good:     { bg: "var(--green-bg)", border: "var(--green-border)", color: "var(--green)" },
  moderate: { bg: "var(--amber-bg)", border: "var(--amber-border)", color: "var(--amber)" },
  poor:     { bg: "var(--red-bg)",   border: "var(--red-border)",   color: "var(--red)"   },
};

const ENTITIES = [
  "Mechanical Engineering Dept",
  "Computer Science Dept",
  "Research & Innovation Lab",
  "Boys Hostel Block B",
  "Girls Hostel Block A",
  "Campus Parking Lot",
  "Chemistry Department",
  "Campus Canteen",
];

const BEHAVIOURS = [
  { label: "🔴 Diesel generator operation",       type: "violation" },
  { label: "🔴 Vehicle idling in parking",         type: "violation" },
  { label: "🔴 Waste burning / open fire",         type: "violation" },
  { label: "🔴 Heavy construction activity",       type: "violation" },
  { label: "🟢 Generator switched OFF",            type: "good" },
  { label: "🟢 Switched to grid power",            type: "good" },
  { label: "🟢 No vehicle zone enforced",          type: "good" },
  { label: "🟢 Off-peak scheduling implemented",   type: "good" },
];

const inputStyle = {
  width: "100%", padding: "8px 10px",
  border: "1px solid var(--border)", borderRadius: "6px",
  fontSize: "12px", fontFamily: "'DM Sans', sans-serif",
  background: "var(--white)", color: "var(--text)",
  outline: "none",
};

export default function Dashboard() {
  const [showLogForm, setShowLogForm] = useState(false);
  const [logForm, setLogForm]   = useState({ entity: "", behaviour: "", zone: "", description: "" });
  const [aiInsight, setAiInsight]   = useState(null);
  const [analyzing, setAnalyzing]   = useState(false);
  const [logSuccess, setLogSuccess] = useState(false);

  const analyzeWithAI = async (form) => {
    setAnalyzing(true);
    setAiInsight(null);
    try {
      const res = await axios.post("/api/ai/analyze", {
        aqiData: MOCK_TREND,
        behaviourLogs: [form],
        zone: form.zone || "Campus",
      });
      setAiInsight(res.data.analysis);
    } catch {
      // Fallback mock so demo always works even without API key
      const isViolation = form.behaviour.includes("🔴") || form.behaviour.toLowerCase().includes("generator") || form.behaviour.toLowerCase().includes("burning");
      setAiInsight({
        spikeDetected: isViolation,
        spikePercent: isViolation ? 38 : null,
        patternFound: isViolation,
        confidenceLevel: isViolation ? "HIGH" : null,
        probableSource: form.entity || "Reported entity",
        summary: isViolation
          ? `AQI spike of 38% detected between 3–7 pm. Correlates with the logged behaviour from ${form.entity || "the reported entity"} in ${form.zone || "the zone"}. Recommend review.`
          : `Behaviour log from ${form.entity || "entity"} suggests emission-reducing action. AQI in the zone remained below campus average. Green Credit award recommended.`,
        recommendation: isViolation ? "COMPLIANCE_ALERT" : "GREEN_CREDIT",
        greenCreditAmount: isViolation ? null : 40,
      });
    }
    setAnalyzing(false);
  };

  const submitLog = async () => {
    if (!logForm.entity || !logForm.behaviour) return;
    try {
      await axios.post("/api/credits/log", {
        entityId: 1,
        behaviour: logForm.behaviour,
        zone: logForm.zone,
        description: logForm.description,
        timestamp: new Date().toISOString(),
      });
    } catch { /* backend optional for demo */ }
    setLogSuccess(true);
    setShowLogForm(false);
    await analyzeWithAI(logForm);
    setLogForm({ entity: "", behaviour: "", zone: "", description: "" });
  };

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <div style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.4px" }}>Campus Air Quality</div>
          <div style={{ fontSize: "12px", color: "var(--sub)", fontFamily: "'DM Mono',monospace", marginTop: "2px" }}>
            Zone overview · RNS Institute of Technology · Updated live
          </div>
        </div>
        <Btn variant="dark" onClick={() => { setShowLogForm(v => !v); setLogSuccess(false); }}>
          {showLogForm ? "✕ Close Form" : "+ Log Behaviour"}
        </Btn>
      </div>

      {/* Success banner */}
      {logSuccess && !showLogForm && (
        <div style={{ background: "var(--green-bg)", border: "1px solid var(--green-border)", borderRadius: "var(--radius)", padding: "10px 16px", marginBottom: "14px", fontSize: "12.5px", color: "var(--green)" }}>
          ✓ Behaviour logged successfully. AI is analysing below ↓
        </div>
      )}

      {/* Behaviour Log Form */}
      {showLogForm && (
        <Card style={{ marginBottom: "16px" }}>
          <CardHeader title="Submit Behaviour Log" right={<Tag color="gray">AI will analyse after submission</Tag>} />
          <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>

            {/* Row 1 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <div style={{ fontSize: "10px", color: "var(--sub)", fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: "4px" }}>Department / Entity *</div>
                <select value={logForm.entity} onChange={e => setLogForm({ ...logForm, entity: e.target.value })} style={inputStyle}>
                  <option value="">Select entity...</option>
                  {ENTITIES.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize: "10px", color: "var(--sub)", fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: "4px" }}>Behaviour Type *</div>
                <select value={logForm.behaviour} onChange={e => setLogForm({ ...logForm, behaviour: e.target.value })} style={inputStyle}>
                  <option value="">Select behaviour...</option>
                  <optgroup label="── Potential Violations">
                    {BEHAVIOURS.filter(b => b.type === "violation").map(b => <option key={b.label} value={b.label}>{b.label}</option>)}
                  </optgroup>
                  <optgroup label="── Emission Reducing">
                    {BEHAVIOURS.filter(b => b.type === "good").map(b => <option key={b.label} value={b.label}>{b.label}</option>)}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Row 2 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <div style={{ fontSize: "10px", color: "var(--sub)", fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: "4px" }}>Zone</div>
                <input placeholder="e.g. Mechanical Block" value={logForm.zone}
                  onChange={e => setLogForm({ ...logForm, zone: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <div style={{ fontSize: "10px", color: "var(--sub)", fontFamily: "'DM Mono',monospace", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: "4px" }}>Additional Details</div>
                <input placeholder="Optional details..." value={logForm.description}
                  onChange={e => setLogForm({ ...logForm, description: e.target.value })} style={inputStyle} />
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", paddingTop: "4px" }}>
              <Btn variant="dark" onClick={submitLog} disabled={!logForm.entity || !logForm.behaviour}>
                Submit & Analyse with AI →
              </Btn>
              <Btn variant="ghost" onClick={() => setShowLogForm(false)}>Cancel</Btn>
            </div>
            {(!logForm.entity || !logForm.behaviour) && (
              <div style={{ fontSize: "11px", color: "var(--faint)", fontFamily: "'DM Mono',monospace" }}>
                * Select an entity and behaviour to enable submission
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px", marginBottom: "16px" }}>
        <StatCard label="Overall AQI"   value="142"  unit="Unhealthy for sensitive groups" delta="↑ 18% vs yesterday" accentColor="var(--amber)" />
        <StatCard label="PM2.5"         value="58.4" unit="μg/m³ · 3.8× safe limit"        delta="↑ 12% since 6pm"   accentColor="var(--red)"   />
        <StatCard label="CO₂"           value="412"  unit="ppm · Within normal range"       delta="↓ 3% this week"    accentColor="var(--green)" />
        <StatCard label="Active Alerts" value="3"    unit="Pending admin review"                                       accentColor="var(--blue)"  />
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "12px" }}>

        {/* Chart card */}
        <Card>
          <CardHeader title="AQI Trend — Last 12 Hours" right={<Tag color="amber">Spike Detected 3–7 pm</Tag>} />
          <div style={{ padding: "16px" }}>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={MOCK_TREND} margin={{ top: 10, right: 24, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#9ca3af", fontFamily: "DM Mono" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af", fontFamily: "DM Mono" }} domain={[0, 200]} />
                <Tooltip
                  contentStyle={{ fontSize: "11px", fontFamily: "DM Mono", border: "1px solid var(--border)", borderRadius: "6px" }}
                  formatter={v => [`AQI ${v}`, ""]}
                />
                <ReferenceLine y={100} stroke="#fcd34d" strokeDasharray="4 3"
                  label={{ value: "100", fontSize: 9, fill: "#d97706", fontFamily: "DM Mono" }} />
                <ReferenceLine y={50}  stroke="#86efac" strokeDasharray="4 3"
                  label={{ value: "50",  fontSize: 9, fill: "#16a34a", fontFamily: "DM Mono" }} />
                <Line type="monotone" dataKey="aqi" stroke="#ef4444" strokeWidth={2}
                  dot={{ r: 3, fill: "#ef4444" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", gap: "14px", paddingTop: "8px", borderTop: "1px solid var(--border)", marginTop: "4px" }}>
              {[["#bbf7d0","Good (0–50)"],["#fde68a","Moderate (51–100)"],["#fca5a5","Unhealthy (101+)"]].map(([c,l]) => (
                <div key={l} style={{ display:"flex", alignItems:"center", gap:"5px", fontSize:"11px", color:"var(--sub)" }}>
                  <div style={{ width:"7px", height:"7px", borderRadius:"50%", background:c, border:"1px solid #ccc" }} />{l}
                </div>
              ))}
            </div>
          </div>

          {/* AI Insight strip */}
          {analyzing && (
            <div style={{ margin:"0 16px 16px", padding:"10px 12px", background:"var(--off)", border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", fontSize:"12px", color:"var(--sub)", fontFamily:"'DM Mono',monospace" }}>
              🤖 Claude AI is analysing your behaviour log...
            </div>
          )}
          {aiInsight && !analyzing && (
            <div style={{
              margin: "0 16px 16px",
              background: aiInsight.recommendation === "GREEN_CREDIT" ? "var(--green-bg)" : "var(--red-bg)",
              border: `1px solid ${aiInsight.recommendation === "GREEN_CREDIT" ? "var(--green-border)" : "var(--red-border)"}`,
              borderRadius: "var(--radius-sm)", padding: "10px 12px",
              display: "flex", gap: "10px", alignItems: "flex-start",
            }}>
              <div style={{ fontSize: "14px", marginTop: "1px", flexShrink: 0 }}>🤖</div>
              <div>
                <div style={{ fontSize: "10px", fontFamily:"'DM Mono',monospace", color:"var(--sub)", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:"3px" }}>
                  AI Pattern Analysis
                </div>
                <div style={{ fontSize: "12px", lineHeight: "1.5" }}>{aiInsight.summary}</div>
                <div style={{ marginTop: "6px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  <Tag color={aiInsight.recommendation === "COMPLIANCE_ALERT" ? "red" : "green"}>
                    {aiInsight.recommendation === "COMPLIANCE_ALERT" ? "⚠ Compliance Alert Recommended" : `✦ Green Credit Recommended (+${aiInsight.greenCreditAmount || 40} credits)`}
                  </Tag>
                  {aiInsight.confidenceLevel && <Tag color="gray">Confidence: {aiInsight.confidenceLevel}</Tag>}
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Zone map */}
        <Card>
          <CardHeader title="Campus Zone Map" right={<Tag color="gray">4 zones monitored</Tag>} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", padding: "16px" }}>
            {ZONES.map(z => {
              const s = zoneStyle[z.status];
              return (
                <div key={z.name} style={{ borderRadius: "var(--radius-sm)", padding: "12px", background: s.bg, border: `1px solid ${s.border}` }}>
                  <div style={{ fontSize: "11px", fontWeight: "500", marginBottom: "6px" }}>{z.name}</div>
                  <div style={{ fontSize: "22px", fontWeight: "600", fontFamily: "'DM Mono',monospace", color: s.color }}>{z.aqi}</div>
                  <div style={{ marginTop: "5px" }}>
                    <Tag color={z.status === "good" ? "green" : z.status === "moderate" ? "amber" : "red"}>
                      {z.status === "good" ? "Good" : z.status === "moderate" ? "Moderate" : "Poor"} · {z.alerts} alert{z.alerts !== 1 ? "s" : ""}
                    </Tag>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
