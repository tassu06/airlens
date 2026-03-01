import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardHeader, Tag, Btn } from "../components/Card";

export default function Leaderboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("month");

  useEffect(() => {
    axios.get("/api/credits/leaderboard")
      .then(r => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const rankColor = (i) => i === 0 ? "#b45309" : i === 1 ? "#6b7280" : i === 2 ? "#92400e" : "var(--sub)";

  if (loading) return <div style={{ padding: "40px", textAlign: "center", color: "var(--sub)" }}>Loading leaderboard...</div>;

  const performers = data?.topPerformers || [];
  const violators = data?.topViolators || [];

  return (
    <div style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
        <div>
          <div style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.4px" }}>Accountability Leaderboard</div>
          <div style={{ fontSize: "12px", color: "var(--sub)", fontFamily: "'DM Mono', monospace", marginTop: "2px" }}>October 2025 · All campus entities</div>
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {["week", "month", "all"].map(f => (
            <Btn key={f} variant={filter === f ? "dark" : "ghost"} onClick={() => setFilter(f)} style={{ fontSize: "11px" }}>
              {f === "week" ? "This Week" : f === "month" ? "This Month" : "All Time"}
            </Btn>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "12px", marginBottom: "16px" }}>
        {[
          { icon: "🌿", val: "2,840", color: "var(--green)", label: "Green Credits issued this month" },
          { icon: "⚠️", val: "14", color: "var(--red)", label: "Compliance alerts this month" },
          { icon: "📉", val: "−12%", color: "var(--amber)", label: "Campus AQI vs last month" },
        ].map(s => (
          <Card key={s.label} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ fontSize: "20px" }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: "22px", fontWeight: "600", fontFamily: "'DM Mono', monospace", color: s.color }}>{s.val}</div>
              <div style={{ fontSize: "11px", color: "var(--sub)", marginTop: "1px" }}>{s.label}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Tables */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        {/* Green Credits */}
        <Card>
          <CardHeader title="Green Credit Rankings" right={<Tag color="green">Most Improved</Tag>} />
          {performers.slice(0, 5).map((e, i) => {
            const pct = Math.round((e.credits / (performers[0]?.credits || 1)) * 100);
            return (
              <div key={e.id} style={{
                display: "flex", alignItems: "center", padding: "10px 16px", gap: "12px",
                borderBottom: i < 4 ? "1px solid var(--border)" : "none",
              }}>
                <div style={{ fontSize: "13px", fontWeight: "600", fontFamily: "'DM Mono', monospace", width: "20px", textAlign: "center", color: rankColor(i) }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "13px", fontWeight: "500" }}>{e.name}</div>
                  <div style={{ fontSize: "11px", color: "var(--sub)" }}>{e.logs} behaviour logs</div>
                </div>
                <div style={{ width: "72px" }}>
                  <div style={{ height: "4px", background: "var(--border)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: "var(--green)", borderRadius: "2px" }} />
                  </div>
                </div>
                <div style={{ textAlign: "right", minWidth: "52px" }}>
                  <div style={{ fontSize: "13px", fontWeight: "600", fontFamily: "'DM Mono', monospace", color: "var(--green)" }}>{e.credits} ✦</div>
                  <div style={{ fontSize: "10px", color: "var(--sub)" }}>credits</div>
                </div>
              </div>
            );
          })}
        </Card>

        {/* Violations */}
        <Card>
          <CardHeader title="Compliance Alert Rankings" right={<Tag color="red">Most Violations</Tag>} />
          {violators.filter(e => e.alerts > 0).slice(0, 5).map((e, i) => {
            const maxAlerts = violators[0]?.alerts || 1;
            const pct = Math.round((e.alerts / maxAlerts) * 100);
            return (
              <div key={e.id} style={{
                display: "flex", alignItems: "center", padding: "10px 16px", gap: "12px",
                borderBottom: i < 3 ? "1px solid var(--border)" : "none",
              }}>
                <div style={{ fontSize: "13px", fontWeight: "600", fontFamily: "'DM Mono', monospace", width: "20px", textAlign: "center", color: i < 2 ? "var(--red)" : "var(--amber)" }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "13px", fontWeight: "500" }}>{e.name}</div>
                  <div style={{ fontSize: "11px", color: "var(--sub)" }}>{e.alerts} unresolved alerts</div>
                </div>
                <div style={{ width: "72px" }}>
                  <div style={{ height: "4px", background: "var(--border)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: i < 2 ? "var(--red)" : "var(--amber)", borderRadius: "2px" }} />
                  </div>
                </div>
                <div style={{ textAlign: "right", minWidth: "52px" }}>
                  <div style={{ fontSize: "13px", fontWeight: "600", fontFamily: "'DM Mono', monospace", color: i < 2 ? "var(--red)" : "var(--amber)" }}>{e.alerts} ⚠</div>
                  <div style={{ fontSize: "10px", color: "var(--sub)" }}>alerts</div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
