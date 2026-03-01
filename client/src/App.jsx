import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Leaderboard from "./pages/Leaderboard";
import ViolationCard from "./pages/ViolationCard";
import PolicyScorer from "./pages/PolicyScorer";

const navStyle = {
  padding: "5px 14px",
  borderRadius: "6px",
  fontSize: "12px",
  fontWeight: "500",
  color: "var(--sub)",
  transition: "all 0.15s",
  border: "none",
  background: "none",
};

const activeStyle = {
  ...navStyle,
  background: "var(--text)",
  color: "var(--white)",
};

function Nav() {
  return (
    <nav style={{
      background: "var(--white)",
      borderBottom: "1px solid var(--border)",
      padding: "0 24px",
      height: "52px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 50,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{ fontSize: "15px", fontWeight: "600", letterSpacing: "-0.3px" }}>
          Air<span style={{ color: "var(--green)" }}>Lens</span>
        </div>
        <div style={{ width: "1px", height: "18px", background: "var(--border)" }} />
        <div style={{ fontSize: "11px", color: "var(--sub)", fontFamily: "'DM Mono', monospace" }}>
          RNS Institute of Technology, Bengaluru
        </div>
      </div>

      <div style={{ display: "flex", gap: "2px" }}>
        {[
          { to: "/", label: "Dashboard" },
          { to: "/leaderboard", label: "Leaderboard" },
          { to: "/violations", label: "Violation Card" },
          { to: "/policy", label: "Policy Scorer" },
        ].map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            style={({ isActive }) => isActive ? activeStyle : navStyle}
          >
            {label}
          </NavLink>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: "5px",
          background: "var(--green-bg)", border: "1px solid var(--green-border)",
          color: "var(--green)", padding: "3px 9px", borderRadius: "20px",
          fontSize: "11px", fontFamily: "'DM Mono', monospace",
        }}>
          <div style={{
            width: "6px", height: "6px", background: "var(--green)",
            borderRadius: "50%", animation: "blink 1.8s infinite",
          }} />
          Live
        </div>
        <div style={{
          fontSize: "10px", fontFamily: "'DM Mono', monospace",
          color: "var(--amd)", border: "1px solid #fca5a5",
          background: "#fff5f5", padding: "3px 8px", borderRadius: "4px",
        }}>
          AMD × Slingshot
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.25} }
      `}</style>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/violations" element={<ViolationCard />} />
        <Route path="/policy" element={<PolicyScorer />} />
      </Routes>
    </BrowserRouter>
  );
}
