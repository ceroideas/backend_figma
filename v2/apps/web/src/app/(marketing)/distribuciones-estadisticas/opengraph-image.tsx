import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Distribuciones estadísticas: guía para modelar incertidumbre";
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
          padding: "80px",
          background: "linear-gradient(135deg, #0B1120 0%, #0f1729 50%, #0B1120 100%)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "48px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "#4ECDC4",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0B1120",
              fontWeight: 800,
              fontSize: "24px",
            }}
          >
            Z
          </div>
          <span style={{ color: "#fff", fontSize: "28px", fontWeight: 700 }}>ztris</span>
        </div>

        <h1
          style={{
            fontSize: "64px",
            fontWeight: 800,
            color: "#fff",
            lineHeight: 1.1,
            margin: 0,
            marginBottom: "24px",
          }}
        >
          Distribuciones estadísticas
        </h1>
        <p
          style={{
            fontSize: "28px",
            color: "#94a3b8",
            margin: 0,
            lineHeight: 1.4,
          }}
        >
          Guía completa para modelar incertidumbre financiera
        </p>

        <div
          style={{
            position: "absolute",
            top: "0",
            right: "0",
            width: "400px",
            height: "400px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(78,205,196,0.15) 0%, transparent 70%)",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
