import { useState } from "react";
import axios from "axios";
import { Card, CardHeader, Tag, Btn } from "../components/Card";

const MOCK_ALERT = {
  id: "VIO-2025-0041",
  title: "Diesel Generator — Unscheduled Usage",
  entity: "Mechanical Engineering Department",
  zone: "Mechanical Block",
  datetime: "October 15, 2025 · 14:45 – 19:15 IST",
  behaviourLogged: "500 kVA diesel generator operated during scheduled grid availability. Logged by dept admin at 14:47 IST.",
  evidence: {
    aqiChange: "88 → 168 (+91%)",
    timeWindow: "15:00 – 19:00",
    confidence: "HIGH",
    windNote: "Wind direction (NE) rules out CS Block as contributing source.",
    priorIncident: "Similar pattern on Oct 8: +78% spike, same zone.",
  },
  recommendation: "Issue compliance notice. Request generator schedule. Deduct 50 Green Credits. Second occurrence within 30 days.",
};

const QUEUE = [
  { id: "VIO-0041", label: "Mech Dept Generator",       severity: "high",   time: "2 min ago" },
  { id: "VIO-0040", label: "Parking Lot Idling",         severity: "high",   time: "1 hr ago"  },
  { id: "VIO-0039", label: "Boys Hostel Waste Burn",     severity: "medium", time: "3 hrs ago" },
  { id: "GC-0088",  label: "CS Dept Credit Award",       severity: "low",    time: "5 hrs ago" },
];

const SEV_COLOR = { high: "var(--red)", medium: "var(--amber)", low: "var(--green)" };

export default function ViolationCard() {
  const [generating,    setGenerating]    = useState(false);
  const [formalAlert,   setFormalAlert]   = useState(null);
  const [alertApproved, setAlertApproved] = useState(false);
  const [alertDismissed,setAlertDismissed]= useState(false);
  const [creditApproved,setCreditApproved]= useState(false);

  // ── Generate formal compliance notice via Claude ──
  const generateFormalAlert = async () => {
    setGenerating(true);
    try {
      const res = await axios.post("/api/ai/generate-alert", {
        entity: MOCK_ALERT.entity,
        zone:   MOCK_ALERT.zone,
        analysis: {
          summary: "AQI spike of 91% detected in Mechanical Block. High correlation with diesel generator usage.",
          confidenceLevel: "HIGH",
          spikePercent: 91,
          spikeTime: "15:00",
        },
        behaviourLog: { behaviour: "Diesel generator operation", timestamp: MOCK_ALERT.datetime },
      });
      setFormalAlert(res.data.alert);
    } catch {
      // Fallback so demo works without API
      setFormalAlert({
        alertId: "VIO-2025-0041",
        title: "Unscheduled Diesel Generator Operation",
        formalNotice: `This compliance alert is issued to the Head of the Mechanical Engineering Department, RNSIT. Air quality monitoring data recorded on October 15, 2025 indicates a 91% spike in PM2.5 levels in your zone between 15:00–19:00 IST, correlating strongly with the logged operation of a 500 kVA diesel generator during scheduled grid availability hours. This constitutes a violation of the RNSIT Sustainable Campus Policy, Section 4.2.`,
        requiredAction: "Submit a generator usage schedule to the Campus Sustainability Office within 7 days and provide justification for usage during grid availability hours.",
        creditDeduction: 50,
        escalationNote: "Failure to respond within 7 days will result in escalation to the Principal's office and an additional 25 Green Credit deduction.",
      });
    }
    setGenerating(false);
  };

  // ── Approve compliance alert → deduct credits ──
  const approveAlert = async () => {
    try {
      await axios.post("/api/credits/deduct", { entityId: 5, amount: 50, alertId: MOCK_ALERT.id });
    } catch { /* backend optional */ }
    setAlertApproved(true);
  };

  // ── Approve green credit award → add credits ──
  const approveGreenCredit = async () => {
    try {
      await axios.post("/api/credits/award", { entityId: 1, amount: 80, reason: "18 consecutive days zero generator usage — passive credit award" });
    } catch { /* backend optional */ }
    setCreditApproved(true);
  };

  return (
    <div style={{ padding:"24px", maxWidth:"1200px", margin:"0 auto" }}>

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"20px" }}>
        <div>
          <div style={{ fontSize:"20px", fontWeight:"600", letterSpacing:"-0.4px" }}>Compliance Alert</div>
          <div style={{ fontSize:"12px", color:"var(--sub)", fontFamily:"'DM Mono',monospace", marginTop:"2px" }}>
            AI-generated · Awaiting admin approval · Nothing issued until approved
          </div>
        </div>
        <Tag color="amber">2 of 3 alerts pending</Tag>
      </div>

      {/* Status banners */}
      {alertApproved && (
        <div style={{ background:"var(--green-bg)", border:"1px solid var(--green-border)", borderRadius:"var(--radius)", padding:"10px 16px", marginBottom:"14px", fontSize:"12.5px", color:"var(--green)" }}>
          ✓ Compliance alert approved and issued. 50 Green Credits deducted from Mechanical Engineering Department.
        </div>
      )}
      {alertDismissed && (
        <div style={{ background:"var(--off)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"10px 16px", marginBottom:"14px", fontSize:"12.5px", color:"var(--sub)" }}>
          Alert dismissed. No action taken.
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px" }}>

        {/* ── Violation Card ── */}
        <Card>
          <div style={{ padding:"16px", background:"var(--red-bg)", borderBottom:"1px solid var(--border)" }}>
            <div style={{ fontSize:"10px", fontFamily:"'DM Mono',monospace", color:"var(--sub)", marginBottom:"4px" }}>
              ALERT #{MOCK_ALERT.id} · SECOND OCCURRENCE
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div style={{ fontSize:"15px", fontWeight:"600" }}>{MOCK_ALERT.title}</div>
              <Tag color={alertApproved ? "green" : alertDismissed ? "gray" : "amber"}>
                {alertApproved ? "Approved" : alertDismissed ? "Dismissed" : "Pending Review"}
              </Tag>
            </div>
          </div>

          <div style={{ padding:"16px", display:"flex", flexDirection:"column", gap:"14px" }}>
            {[
              { label:"Entity",            value: MOCK_ALERT.entity,          highlight: true  },
              { label:"Date & Time",       value: MOCK_ALERT.datetime,        highlight: false },
              { label:"Behaviour Logged",  value: MOCK_ALERT.behaviourLogged, highlight: false },
            ].map(f => (
              <div key={f.label}>
                <div style={{ fontSize:"10px", fontFamily:"'DM Mono',monospace", color:"var(--sub)", textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:"3px" }}>{f.label}</div>
                <div style={{ fontSize:"12.5px", lineHeight:"1.5", color: f.highlight ? "var(--red)" : "var(--text)", fontWeight: f.highlight ? "600" : "400" }}>{f.value}</div>
              </div>
            ))}

            <div>
              <div style={{ fontSize:"10px", fontFamily:"'DM Mono',monospace", color:"var(--sub)", textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:"3px" }}>AI Evidence Summary</div>
              <div style={{ background:"var(--off)", border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", padding:"10px 12px", fontSize:"12px", fontFamily:"'DM Mono',monospace", lineHeight:"1.7" }}>
                AQI in {MOCK_ALERT.zone}: <span style={{ color:"var(--amber)", fontWeight:"500" }}>{MOCK_ALERT.evidence.aqiChange}</span> between {MOCK_ALERT.evidence.timeWindow}.<br/>
                Correlation confidence: <span style={{ color:"var(--amber)", fontWeight:"500" }}>{MOCK_ALERT.evidence.confidence}</span>.<br/>
                {MOCK_ALERT.evidence.windNote}<br/>
                {MOCK_ALERT.evidence.priorIncident}
              </div>
            </div>

            <div>
              <div style={{ fontSize:"10px", fontFamily:"'DM Mono',monospace", color:"var(--sub)", textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:"3px" }}>Recommended Action</div>
              <div style={{ fontSize:"12.5px", lineHeight:"1.5" }}>{MOCK_ALERT.recommendation}</div>
            </div>

            {/* Generate formal notice button */}
            {!formalAlert && !alertApproved && !alertDismissed && (
              <Btn variant="outline" onClick={generateFormalAlert} disabled={generating}>
                {generating ? "🤖 Generating notice..." : "🤖 Generate Formal Notice with AI"}
              </Btn>
            )}

            {/* Formal notice output */}
            {formalAlert && (
              <div style={{ background:"var(--off)", border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", padding:"12px" }}>
                <div style={{ fontSize:"10px", fontFamily:"'DM Mono',monospace", color:"var(--sub)", textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:"6px" }}>Formal Notice (AI-drafted)</div>
                <div style={{ fontSize:"12px", lineHeight:"1.6", marginBottom:"8px" }}>{formalAlert.formalNotice}</div>
                <div style={{ fontSize:"12px", color:"var(--sub)", marginBottom:"4px" }}><strong>Required action:</strong> {formalAlert.requiredAction}</div>
                <div style={{ fontSize:"12px", color:"var(--red)" }}><strong>Escalation:</strong> {formalAlert.escalationNote}</div>
                <div style={{ marginTop:"8px" }}><Tag color="red">−{formalAlert.creditDeduction} Green Credits on approval</Tag></div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ padding:"12px 16px", borderTop:"1px solid var(--border)", display:"flex", gap:"8px" }}>
            <Btn variant="green"   onClick={approveAlert}                  disabled={alertApproved || alertDismissed}>✓ Approve & Issue</Btn>
            <Btn variant="outline" onClick={() => setAlertDismissed(true)} disabled={alertApproved || alertDismissed}>✗ Dismiss</Btn>
            <Btn variant="ghost">Request More Info</Btn>
          </div>
        </Card>

        {/* ── Right Panel ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>

          {/* Queue */}
          <Card>
            <CardHeader title="Pending Admin Queue" right={<Tag color="red">3 pending</Tag>} />
            <div style={{ padding:"0 16px" }}>
              {QUEUE.map((q,i) => (
                <div key={q.id} style={{ display:"flex", alignItems:"center", gap:"10px", padding:"10px 0", borderBottom: i < QUEUE.length-1 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ width:"6px", height:"6px", borderRadius:"50%", background: SEV_COLOR[q.severity], flexShrink:0 }} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:"12.5px" }}>#{q.id} · {q.label}</div>
                    <div style={{ fontSize:"11px", color:"var(--sub)", textTransform:"capitalize" }}>{q.severity} severity</div>
                  </div>
                  <div style={{ fontSize:"10px", color:"var(--faint)", fontFamily:"'DM Mono',monospace" }}>{q.time}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Dept stats */}
          <Card>
            <CardHeader title="Mech Dept — October History" />
            <div style={{ padding:"14px 16px", display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"8px", textAlign:"center" }}>
              {[
                { val:"5",    color:"var(--red)",   label:"Alerts this month" },
                { val:"−150", color:"var(--amber)", label:"Credits deducted"  },
                { val:"↑47%", color:"var(--red)",   label:"Avg AQI spike"     },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ fontSize:"20px", fontWeight:"600", fontFamily:"'DM Mono',monospace", color:s.color }}>{s.val}</div>
                  <div style={{ fontSize:"10px", color:"var(--sub)", marginTop:"2px" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* ── Green Credit Award — FIXED ── */}
          <Card style={{ background: creditApproved ? "var(--white)" : "var(--green-bg)", borderColor:"var(--green-border)" }}>
            <CardHeader
              title="Green Credit Award Ready"
              right={creditApproved ? <Tag color="green">✓ Approved</Tag> : <Tag color="green">+80 credits</Tag>}
            />
            <div style={{ padding:"12px 16px", fontSize:"12.5px", lineHeight:"1.6" }}>
              {creditApproved
                ? "✓ 80 Green Credits awarded to CS Department. Their leaderboard position has been updated."
                : <>CS Department logged <strong>zero generator usage</strong> for 18 consecutive days. Zone AQI averaged <strong>44</strong> — 69% below campus mean. Passive credit award triggered.</>
              }
            </div>
            {!creditApproved && (
              <div style={{ padding:"0 16px 14px" }}>
                <Btn
                  variant="green"
                  onClick={approveGreenCredit}
                  style={{ width:"100%", justifyContent:"center" }}
                >
                  ✓ Approve Credit Award
                </Btn>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
