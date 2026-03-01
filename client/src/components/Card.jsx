export function Card({ children, style }) {
  return (
    <div style={{
      background: "var(--white)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      ...style,
    }}>
      {children}
    </div>
  );
}

export function CardHeader({ title, right }) {
  return (
    <div style={{
      padding: "12px 16px",
      borderBottom: "1px solid var(--border)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
    }}>
      <div style={{ fontSize: "11px", fontWeight: "500", color: "var(--sub)", textTransform: "uppercase", letterSpacing: "0.6px", fontFamily: "'DM Mono', monospace" }}>
        {title}
      </div>
      {right}
    </div>
  );
}

export function Tag({ children, color = "gray" }) {
  const styles = {
    gray: { background: "var(--off)", color: "var(--sub)", border: "1px solid var(--border)" },
    green: { background: "var(--green-bg)", color: "var(--green)", border: "1px solid var(--green-border)" },
    red: { background: "var(--red-bg)", color: "var(--red)", border: "1px solid var(--red-border)" },
    amber: { background: "var(--amber-bg)", color: "var(--amber)", border: "1px solid var(--amber-border)" },
    blue: { background: "var(--blue-bg)", color: "var(--blue)", border: "1px solid var(--blue-border)" },
  };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "2px 8px", borderRadius: "4px",
      fontSize: "11px", fontFamily: "'DM Mono', monospace", fontWeight: "500",
      ...styles[color],
    }}>
      {children}
    </span>
  );
}

export function Btn({ children, onClick, variant = "outline", style, disabled }) {
  const variants = {
    dark: { background: "var(--text)", color: "var(--white)", border: "none" },
    outline: { background: "var(--white)", color: "var(--text)", border: "1px solid var(--border-strong)" },
    green: { background: "var(--green)", color: "var(--white)", border: "none" },
    ghost: { background: "none", color: "var(--sub)", border: "1px solid var(--border)" },
    danger: { background: "var(--red-bg)", color: "var(--red)", border: "1px solid var(--red-border)" },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: "5px",
        padding: "6px 14px", borderRadius: "var(--radius-sm)",
        fontSize: "12px", fontWeight: "500",
        transition: "all 0.15s", opacity: disabled ? 0.5 : 1,
        ...variants[variant], ...style,
      }}
    >
      {children}
    </button>
  );
}

export function StatCard({ label, value, unit, delta, accentColor }) {
  return (
    <div style={{
      background: "var(--white)",
      border: "1px solid var(--border)",
      borderLeft: `3px solid ${accentColor}`,
      borderRadius: "var(--radius)",
      padding: "14px 16px",
    }}>
      <div style={{ fontSize: "11px", color: "var(--sub)", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>{label}</div>
      <div style={{ fontSize: "28px", fontWeight: "600", lineHeight: 1, fontFamily: "'DM Mono', monospace", letterSpacing: "-1px", color: accentColor }}>{value}</div>
      <div style={{ fontSize: "11px", color: "var(--sub)", marginTop: "4px" }}>{unit}</div>
      {delta && <div style={{ fontSize: "11px", marginTop: "6px", fontFamily: "'DM Mono', monospace", color: delta.startsWith("↑") ? "var(--red)" : "var(--green)" }}>{delta}</div>}
    </div>
  );
}
