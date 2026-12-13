import { ImageResponse } from "next/og";

export const alt = "AI Dispute Engine — AI demand letters in 60 seconds";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Branded default Open Graph image for every page (Look DoD).
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #0f766e 0%, #134e4a 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, opacity: 0.9, display: "flex" }}>AI Dispute Engine</div>
        <div style={{ fontSize: 74, fontWeight: 700, lineHeight: 1.05, marginTop: 24, display: "flex" }}>
          AI demand letters in 60 seconds.
        </div>
        <div style={{ fontSize: 30, opacity: 0.85, marginTop: 28, display: "flex", maxWidth: 900 }}>
          Fight back on deposits, debts, contracts and more — with the right statutes cited.
        </div>
        <div style={{ fontSize: 22, opacity: 0.7, marginTop: 44, display: "flex" }}>
          Self-help software · not a law firm · not legal advice
        </div>
      </div>
    ),
    { ...size },
  );
}
