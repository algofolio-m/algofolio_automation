import React from "react";
import { AbsoluteFill, Audio, Series, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/ArchitectsDaughter";
import { SketchCard } from "./components/SketchCard";

const { fontFamily } = loadFont();

export interface SectionProp {
  heading: string;
  bullets: string[];
  audioFile: string;
  durationInFrames: number;
}

export interface VideoProps {
  format: "short" | "long";
  hook: string;
  marketBadge: string;
  sections: SectionProp[];
  durationInFrames: number;
}

const Scene: React.FC<{ section: SectionProp; isShort: boolean }> = ({ section, isShort }) => {
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: fade, justifyContent: "center", alignItems: "center", padding: isShort ? 60 : 100 }}>
      <Audio src={staticFile(section.audioFile)} />
      <SketchCard width={isShort ? 920 : 1500} height={isShort ? 950 : 620}>
        <h2 style={{ fontSize: isShort ? 54 : 58, marginBottom: 32, color: "#0E3B26" }}>
          {section.heading}
        </h2>
        {section.bullets.map((b, i) => {
          const itemOpacity = interpolate(frame, [15 + i * 25, 30 + i * 25], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div key={i} style={{ fontSize: isShort ? 38 : 36, marginBottom: 24, opacity: itemOpacity, color: "#0E3B26" }}>
              • {b}
            </div>
          );
        })}
      </SketchCard>
    </AbsoluteFill>
  );
};

export const SketchnoteVideo: React.FC<VideoProps> = ({ format, hook, marketBadge, sections }) => {
  const isShort = format === "short";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F9F6EC",
        backgroundImage: "radial-gradient(rgba(14, 59, 38, 0.14) 1.5px, transparent 1.5px)",
        backgroundSize: "28px 28px",
        fontFamily,
        color: "#0E3B26",
      }}
    >
      <div style={{ position: "absolute", top: 48, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 32, fontWeight: 700 }}>algofolio.</div>
        <div style={{ fontSize: 24, padding: "8px 18px", border: "2px solid #0E3B26", borderRadius: 8 }}>
          {marketBadge}
        </div>
      </div>

      <div style={{ position: "absolute", top: isShort ? 150 : 120, left: 60, right: 60, textAlign: "center", fontSize: isShort ? 48 : 44, fontWeight: 700 }}>
        {hook}
      </div>

      <Series>
        {sections.map((sec, idx) => (
          <Series.Sequence key={idx} durationInFrames={sec.durationInFrames}>
            <Scene section={sec} isShort={isShort} />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
