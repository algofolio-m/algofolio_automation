import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const SketchAtmosphere: React.FC<{ isShort: boolean }> = ({ isShort }) => {
  const frame = useCurrentFrame();
  const drift1 = Math.sin(frame * 0.04) * 14;
  const drift2 = Math.cos(frame * 0.035) * 16;
  const rot1 = Math.sin(frame * 0.03) * 8;
  const rot2 = Math.cos(frame * 0.025) * 10;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* Subtle Paper Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at center, transparent 58%, rgba(14, 59, 38, 0.09) 100%)",
        }}
      />

      {/* Floating Margin Doodle 1: Hand-Drawn Sparkle */}
      <svg
        width="70"
        height="70"
        viewBox="0 0 60 60"
        style={{
          position: "absolute",
          top: isShort ? 230 : 160,
          left: 28,
          opacity: 0.25,
          transform: `translateY(${drift1}px) rotate(${rot1}deg)`,
        }}
      >
        <path
          d="M30 6 L34 25 L54 30 L34 35 L30 54 L26 35 L6 30 L26 25 Z"
          fill="none"
          stroke="#0E3B26"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>

      {/* Floating Margin Doodle 2: Uptrend Zigzag */}
      <svg
        width="85"
        height="65"
        viewBox="0 0 80 60"
        style={{
          position: "absolute",
          bottom: isShort ? 130 : 95,
          right: 34,
          opacity: 0.24,
          transform: `translateY(${drift2}px) rotate(${rot2}deg)`,
        }}
      >
        <path
          d="M8 48 L28 30 L42 40 L68 12 M54 12 L68 12 L68 26"
          fill="none"
          stroke="#0E3B26"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Floating Margin Doodle 3: Spiral Accent */}
      <svg
        width="64"
        height="64"
        viewBox="0 0 60 60"
        style={{
          position: "absolute",
          top: isShort ? 245 : 175,
          right: 30,
          opacity: 0.2,
          transform: `translateY(${-drift1}px) rotate(${-rot2}deg)`,
        }}
      >
        <path
          d="M30 30 m-4 0 a4 4 0 1 0 8 0 a8 8 0 1 0 -16 0 a13 13 0 1 0 26 0 a18 18 0 1 0 -36 0"
          fill="none"
          stroke="#C84B31"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

export const InkWaveform: React.FC<{ bars?: number }> = ({ bars = 18 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, height: 34 }}>
      {Array.from({ length: bars }).map((_, i) => {
        const wave = Math.abs(Math.sin(frame * 0.24 + i * 0.65) * Math.cos(frame * 0.11 + i * 0.3));
        const h = 8 + Math.round(wave * 24);
        return (
          <div
            key={i}
            style={{
              width: 5,
              height: h,
              borderRadius: 4,
              backgroundColor: i % 4 === 0 ? "#C84B31" : "#0E3B26",
              opacity: 0.75,
            }}
          />
        );
      })}
    </div>
  );
};
