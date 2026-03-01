import { useState } from "react";
import axios from "axios";
import { Card, CardHeader, Tag, Btn } from "../components/Card";

const SAMPLE_POLICIES = [
  {
    name: "BBMP Clean Air Policy 2024",
    text: "The Bruhat Bengaluru Mahanagara Palike hereby implements the following clean air measures: 1) Odd-even vehicle rationing on arterial roads during peak hours 7am-10am and 5pm-8pm. 2) Ban on crop burning within 10km of city limits. 3) Construction dust control measures mandatory for all projects above 500 sq ft. 4) Periodic vehicle emission checks at 50 checkpoints. 5) Green cover maintenance mandate for all new developments. Implementation timeline: 6 months. Penalties for non-compliance: Rs 500 to Rs 5000.",
  },
  {
    name: "RNSIT Campus Sustainability Policy",
    text: "RNSIT commits to reducing campus carbon footprint by 30% by 2027. Measures include: solar panel installation on all buildings, mandatory EV charging infrastructure, reduction of diesel generator usage by 50%, waste segregation and composting, green building certifications for new construction, annual sustainability audit, and student green committee for monitoring and enforcement.",
  },
  {
    name: "KSPCB Air Quality Guidelines 2023",
    text: "Karnataka State Pollution Control Board mandates: All industries to install Continuous Emission Monitoring Systems (CEMS). Stack emissions must meet norms under Environment Protection Act. Diesel generator sets above 800 KVA to install scrubbers. Regular ambient air quality monitoring at 25 stations across Bengaluru. Public disclosure of AQI data. Action plans required when AQI exceeds 200 for 3 consecutive days.",
  },
];

function ScoreRing({ score }) {
  const color = score >= 75 ? "var(--green)" : score >= 50 ? "var(--amber)" : "var(--red)";
  const bg    = score >= 75 ? "var(--green-bg)" : score >= 50 ? "var(--amber-bg)" : "var(--red-bg)";
  const bord  = score >= 75 ? "var(--green-border)" : score >= 50 ? "var(--amber-border)" : "var(--red-border)";
  return (
    <div style={{ width:"72px", height:"72px", borderRadius:"50%", border:`6px solid ${bord}`, background:bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
      <span style={{ fontSize:"22px", fontWeight:"600", fontFamily:"'DM Mono',monospace", color }}>{score}</span>
    </div>
  );
}

export default function PolicyScorer() {
  const [fileName, setFileName]   = useState(null);
  const [fileObj,  setFileObj]    = useState(null);
  const [selected, setSelected]   = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result,   setResult]     = useState(null);
  const [error,    setError]      = useState(null);

  const scoreColor = s => s >= 75 ? "var(--green)" : s >= 50 ? "var(--amber)" : "var(--red)";
  const verdictColor = v => {
    if (!v) return "var(--sub)";
    if (v.includes("Highly")) return "var(--green)";
    if (v.includes("Partially") || v === "Effective") return "var(--amber)";
    return "var(--red)";
  };

  const analyzeText = async (policy) => {
    setSelected(policy.name);
    setAnalyzing(true);
    setResult(null);
    setError(null);
    try {
      const res = await axios.post("/api/policy/analyze-text", {
        policyText: policy.text,
        policyName: policy.name,
      });
      setResult(res.data.analysis);
    } catch {
      setError("Analysis failed — make sure your server is running and ANTHROPIC_API_KEY is set in server/.env");
    }
    setAnalyzing(false);
  };

  const handleFileChange = (file) => {
    if (!file) return;
    setFileObj(file);
    setFileName(file.name);
    setResult(null);
    setError(null);
    setSelected(null);
  };

  const analyzeFile = async () => {
    if (!fileObj) return;
    setAnalyzing(true);
    setResult(null);
    setError(null);
    const formData = new FormData();
    formData.append("policy", fileObj);
    try {
      const res = await axios.post("/api/policy/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(res.data.analysis);
    } catch {
      setError("PDF analysis failed. Make sure server is running and try a sample policy first to verify your API key works.");
    }
    setAnalyzing(false);
  };

  return (
    <div style={{ padding:"24px", maxWidth:"1200px", margin:"0 auto" }}>
      <div style={{ marginBottom:"20px" }}>
        <div style={{ fontSize:"20px", fontWeight:"600", letterSpacing:"-0.4px" }}>Policy Effectiveness Scorer</div>
        <div style={{ fontSize:"12px", color:"var(--sub)", fontFamily:"'DM Mono',monospace", marginTop:"2px" }}>
          Upload any campus or government clean air policy · AI audits it against Bengaluru AQI patterns
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1.4fr", gap:"16px", alignItems:"start" }}>

        {/* ── LEFT ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>

          {/* PDF Upload */}
          <Card>
            <CardHeader title="Upload Policy PDF" />
            <div style={{ padding:"16px" }}>
              {/* Drop zone — clicking triggers hidden input via id, not label wrapper */}
              <div style={{
                padding:"24px", border:"2px dashed var(--border)", borderRadius:"var(--radius-sm)",
                textAlign:"center", background:"var(--off)", marginBottom:"12px",
              }}>
                <div style={{ fontSize:"24px", marginBottom:"8px" }}>📄</div>
                <div style={{ fontSize:"13px", fontWeight:"600", marginBottom:"4px" }}>Drop PDF here</div>
                <div style={{ fontSize:"11.5px", color:"var(--sub)", marginBottom:"14px" }}>BBMP orders, KSPCB directives, campus policies</div>
                {/* Hidden file input with unique id */}
                <input
                  id="pdf-upload-input"
                  type="file"
                  accept=".pdf"
                  style={{ display:"none" }}
                  onChange={e => handleFileChange(e.target.files[0])}
                />
                <Btn
                  variant="dark"
                  onClick={() => document.getElementById("pdf-upload-input").click()}
                >
                  Choose PDF File
                </Btn>
              </div>

              {fileName && (
                <div style={{ display:"flex", alignItems:"center", gap:"10px", background:"var(--off)", border:"1px solid var(--border)", borderRadius:"var(--radius-sm)", padding:"10px 12px", marginBottom:"10px" }}>
                  <span style={{ fontSize:"18px" }}>📋</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:"12px", fontWeight:"500" }}>{fileName}</div>
                    <div style={{ fontSize:"10px", color:"var(--sub)", fontFamily:"'DM Mono',monospace" }}>Ready to analyse</div>
                  </div>
                  <Tag color="green">✓ Loaded</Tag>
                </div>
              )}

              <Btn
                variant="dark"
                onClick={analyzeFile}
                disabled={!fileObj || analyzing}
                style={{ width:"100%", justifyContent:"center", opacity: !fileObj ? 0.4 : 1 }}
              >
                {analyzing && selected === null ? "🤖 Analysing PDF..." : "Analyse PDF with AI"}
              </Btn>
              {!fileObj && (
                <div style={{ fontSize:"11px", color:"var(--faint)", fontFamily:"'DM Mono',monospace", marginTop:"6px", textAlign:"center" }}>
                  Choose a file above to enable this button
                </div>
              )}
            </div>
          </Card>

          {/* Sample Policies */}
          <Card>
            <CardHeader title="Or Try a Sample Policy" right={<Tag color="gray">Click to analyse</Tag>} />
            <div style={{ padding:"8px" }}>
              {SAMPLE_POLICIES.map(p => (
                <button
                  key={p.name}
                  onClick={() => analyzeText(p)}
                  disabled={analyzing}
                  style={{
                    display:"block", width:"100%", textAlign:"left",
                    padding:"10px 12px", borderRadius:"var(--radius-sm)",
                    background: selected === p.name ? "var(--off)" : "none",
                    border: selected === p.name ? "1px solid var(--border)" : "1px solid transparent",
                    marginBottom:"4px", cursor: analyzing ? "not-allowed" : "pointer",
                    transition:"all 0.15s", opacity: analyzing && selected !== p.name ? 0.5 : 1,
                    fontFamily:"'DM Sans',sans-serif",
                  }}
                >
                  <div style={{ fontSize:"12.5px", fontWeight:"600", color:"var(--text)", marginBottom:"2px" }}>{p.name}</div>
                  <div style={{ fontSize:"11px", color:"var(--sub)" }}>
                    {selected === p.name && analyzing ? "🤖 Analysing..." : "Click to analyse with AI →"}
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* What AI checks */}
          <Card>
            <CardHeader title="What the AI Analyses" />
            <div style={{ padding:"12px 16px" }}>
              {[
                "Pollutant targeting vs actual spike data",
                "Enforcement timing vs peak pollution windows",
                "Source coverage — vehicles vs generators vs burning",
                "Measurable AQI impact in enforcement zones",
                "Specific revision recommendations with evidence",
              ].map((item,i,arr) => (
                <div key={item} style={{ display:"flex", gap:"8px", padding:"7px 0", borderBottom: i < arr.length-1 ? "1px solid var(--border)" : "none", fontSize:"12px", alignItems:"flex-start" }}>
                  <span style={{ color:"var(--green)", flexShrink:0 }}>✓</span>{item}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* ── RIGHT: Results ── */}
        <div>
          {!result && !analyzing && !error && (
            <Card style={{ padding:"48px 24px", textAlign:"center" }}>
              <div style={{ fontSize:"32px", marginBottom:"12px" }}>📑</div>
              <div style={{ fontSize:"14px", fontWeight:"600", marginBottom:"6px" }}>No policy analysed yet</div>
              <div style={{ fontSize:"12px", color:"var(--sub)" }}>Upload a PDF or click a sample policy on the left to begin</div>
            </Card>
          )}

          {analyzing && (
            <Card style={{ padding:"48px 24px", textAlign:"center" }}>
              <div style={{ fontSize:"32px", marginBottom:"12px" }}>🤖</div>
              <div style={{ fontSize:"14px", fontWeight:"600", marginBottom:"6px" }}>Claude AI is reading the policy...</div>
              <div style={{ fontSize:"12px", color:"var(--sub)" }}>Comparing against Bengaluru AQI patterns</div>
            </Card>
          )}

          {error && (
            <Card style={{ padding:"20px", background:"var(--red-bg)", borderColor:"var(--red-border)" }}>
              <div style={{ fontSize:"13px", color:"var(--red)", marginBottom:"8px" }}>⚠ {error}</div>
              <div style={{ fontSize:"11.5px", color:"var(--sub)" }}>Check that your backend is running: <code style={{ fontFamily:"'DM Mono',monospace" }}>npm run dev</code> in the server folder, and that <code style={{ fontFamily:"'DM Mono',monospace" }}>ANTHROPIC_API_KEY</code> is set in server/.env</div>
            </Card>
          )}

          {result && !analyzing && (
            <Card>
              <CardHeader title={`AI Analysis — ${result.policyName}`} right={<Tag color="gray">Claude AI</Tag>} />

              <div style={{ padding:"20px", borderBottom:"1px solid var(--border)", display:"flex", gap:"20px", alignItems:"center" }}>
                <ScoreRing score={result.overallScore} />
                <div>
                  <div style={{ fontSize:"15px", fontWeight:"600", marginBottom:"4px", color: verdictColor(result.verdict) }}>{result.verdict}</div>
                  <div style={{ fontSize:"12px", color:"var(--sub)", lineHeight:"1.5" }}>{result.summary}</div>
                </div>
              </div>

              <div style={{ padding:"16px", display:"flex", flexDirection:"column", gap:"12px" }}>
                {result.scores && Object.entries(result.scores).map(([key, val]) => {
                  const labels = {
                    pollutantTargeting: "Pollutant Targeting Accuracy",
                    enforcementTiming:  "Enforcement Timing Match",
                    sourceCoverage:     "Source Coverage",
                    measurableImpact:   "Measurable AQI Impact",
                  };
                  const color = scoreColor(val);
                  return (
                    <div key={key}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"5px" }}>
                        <span style={{ fontSize:"12px", fontWeight:"500" }}>{labels[key] || key}</span>
                        <span style={{ fontSize:"12px", fontFamily:"'DM Mono',monospace", color }}>{val} / 100</span>
                      </div>
                      <div style={{ height:"5px", background:"var(--border)", borderRadius:"3px", overflow:"hidden" }}>
                        <div style={{ height:"100%", width:`${val}%`, background:color, borderRadius:"3px" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {result.keyFindings?.length > 0 && (
                <div style={{ margin:"0 16px 12px", background:"var(--amber-bg)", border:"1px solid var(--amber-border)", borderRadius:"var(--radius-sm)", padding:"10px 12px" }}>
                  <div style={{ fontSize:"10px", fontFamily:"'DM Mono',monospace", color:"var(--amber)", textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:"6px" }}>🤖 Key AI Findings</div>
                  {result.keyFindings.map((f,i) => <div key={i} style={{ fontSize:"12px", lineHeight:"1.6", marginBottom:"4px" }}>• {f}</div>)}
                </div>
              )}

              {result.recommendations?.length > 0 && (
                <div style={{ margin:"0 16px 16px", background:"var(--green-bg)", border:"1px solid var(--green-border)", borderRadius:"var(--radius-sm)", padding:"10px 12px" }}>
                  <div style={{ fontSize:"10px", fontFamily:"'DM Mono',monospace", color:"var(--green)", textTransform:"uppercase", letterSpacing:"0.6px", marginBottom:"6px" }}>✓ Recommendations</div>
                  {result.recommendations.map((r,i) => <div key={i} style={{ fontSize:"12px", lineHeight:"1.6", marginBottom:"4px" }}>• {r}</div>)}
                </div>
              )}

              <div style={{ padding:"0 16px 16px" }}>
                <Btn variant="dark" style={{ width:"100%", justifyContent:"center" }}>Download Full Report PDF</Btn>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
