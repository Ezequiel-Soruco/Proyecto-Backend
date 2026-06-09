import React from "react";
import zxcvbn from "zxcvbn";

type PasswordStrengthBarProps = {
  password?: string; // ← ahora es opcional
};

const PasswordStrengthBar: React.FC<PasswordStrengthBarProps> = ({
  password,
}) => {
  const result = zxcvbn(password || "");
  const score = result.score; // 0-4
  const labels = ["Muy débil", "Débil", "Regular", "Fuerte", "Muy fuerte"];
  const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#16a34a"];

  return (
    <div style={{ marginTop: 8 }}>
      <div
        style={{
          height: 6,
          borderRadius: 4,
          background: "#e5e7eb",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${((score + 1) / 5) * 100}%`,
            height: "100%",
            transition: "width 0.3s",
            backgroundColor: colors[score],
          }}
        />
      </div>
      {password && (
        <small style={{ color: colors[score] }}>{labels[score]}</small>
      )}
    </div>
  );
};

export default PasswordStrengthBar;
