import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Ztris — Modelización financiera con simulación de Monte Carlo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #0B1120 0%, #0f1729 50%, #0B1120 100%)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              background: "#4ECDC4",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0B1120",
              fontWeight: 800,
              fontSize: "36px",
            }}
          >
            Z
          </div>
          <span style={{ color: "#fff", fontSize: "48px", fontWeight: 800, letterSpacing: "-0.02em" }}>ztris</span>
        </div>

        <h1
          style={{
            fontSize: "52px",
            fontWeight: 800,
            color: "#fff",
            lineHeight: 1.2,
            margin: 0,
            marginBottom: "20px",
            textAlign: "center",
          }}
        >
          Simula tu negocio
        </h1>
        <p
          style={{
            fontSize: "24px",
            color: "#94a3b8",
            margin: 0,
            lineHeight: 1.5,
            textAlign: "center",
            maxWidth: "800px",
          }}
        >
          Modelización financiera con simulación de Monte Carlo
        </p>

        <div
          style={{
            position: "absolute",
            top: "-100px",
            right: "-100px",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(78,205,196,0.12) 0%, transparent 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-100px",
            left: "-100px",
            width: "400px",
            height: "400px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(43,168,160,0.08) 0%, transparent 70%)",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
