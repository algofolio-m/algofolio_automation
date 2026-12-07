import React from "react";
import { AbsoluteFill, Audio, Series, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/ArchitectsDaughter";
import { SketchCard } from "./components/SketchCard";
import { SketchVisual } from "./components/SketchVisuals";
import { SketchAtmosphere, InkWaveform } from "./components/SketchAtmosphere";

const { fontFamily } = loadFont();

export interface SectionProp {
  heading: string;
  bullets: string[];
  audioFile: string;
  durationInFrames: number;
}

export interface VideoProps {
  format: "short" | "long";
  visual?: string;
  hook: string;
  marketBadge: string;
  sections: SectionProp[];
  durationInFrames: number;
}

const HandArrow: React.FC = () => (
  <svg width="34" height="34" viewBox="0 0 32 32" style={{ flexShrink: 0, marginTop: 6 }}>
    <path d="M 4 16 L 24 16 M 17 9 L 25 16 L 17 23" fill="none" stroke="#0E3B26" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Scene: React.FC<{ section: SectionProp; visual?: string; index: number; total: number; isShort: boolean }> = ({
  section,
  visual,
  index,
  total,
  isShort,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Notebook page-flip / spring entrance + subtle continuous camera push
  const flip = spring({ frame, fps, config: { damping: 14, stiffness: 115 } });
  const rotateY = interpolate(flip, [0, 1], [-14, 0]);
  const slideY = interpolate(flip, [0, 1], [70, 0]);
  const slowZoom = interpolate(frame, [0, section.durationInFrames], [1, 1.028], { extrapolateRight: "clamp" });
  const highlightWidth = interpolate(frame, [10, 30], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: isShort ? "265px 46px 145px" : "185px 80px 105px",
        perspective: 1200,
      }}
    >
      <Audio src={staticFile(section.audioFile)} />
      <div
        style={{
          transform: `translateY(${slideY}px) rotateY(${rotateY}deg) scale(${(0.94 + flip * 0.06) * slowZoom})`,
          transformOrigin: "center center",
        }}
      >
        <SketchCard width={isShort ? 950 : 1560} height={isShort ? 1230 : 690}>
          {/* Step Pill */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 24, fontWeight: 700, padding: "4px 14px", border: "2.5px solid #0E3B26", borderRadius: 20, backgroundColor: "#F9F6EC" }}>
              STEP 0{index + 1} / 0{total}
            </div>
            <InkWaveform bars={12} />
          </div>

          {/* Heading with Marker Highlighter Swipe */}
          <div style={{ position: "relative", display: "inline-block", alignSelf: "flex-start", marginBottom: 24 }}>
            <div
              style={{
                position: "absolute",
                left: -8,
                bottom: 4,
                height: 24,
                width: `${highlightWidth}%`,
                backgroundColor: "rgba(233, 196, 106, 0.65)",
                borderRadius: 6,
                zIndex: 0,
              }}
            />
            <h2 style={{ position: "relative", zIndex: 1, fontSize: isShort ? 52 : 54, margin: 0, color: "#0E3B26" }}>
              {section.heading}
            </h2>
          </div>

          {/* Topic-Matched Animated Trading Graphic */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
            <SketchVisual visual={visual} sceneIndex={index} width={isShort ? 810 : 860} height={isShort ? 380 : 295} />
          </div>

          {/* Spring-Animated Bullet Points */}
          <div>
            {section.bullets.map((b, i) => {
              const itemSpring = spring({ frame: frame - (16 + i * 22), fps, config: { damping: 13 } });
              const slideX = interpolate(itemSpring, [0, 1], [-45, 0]);
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 16,
                    fontSize: isShort ? 38 : 34,
                    marginBottom: 22,
                    opacity: itemSpring,
                    transform: `translateX(${slideX}px)`,
                    color: "#0E3B26",
                  }}
                >
                  <HandArrow />
                  <span>{b}</span>
                </div>
              );
            })}
          </div>
        </SketchCard>
      </div>
    </AbsoluteFill>
  );
};

export const SketchnoteVideo: React.FC<VideoProps> = ({ format, visual, hook, marketBadge, sections, durationInFrames }) => {
  const isShort = format === "short";
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);
  const liveDotOpacity = 0.35 + Math.abs(Math.sin(frame * 0.16)) * 0.65;
  const underlineDraw = interpolate(frame, [10, 42], [460, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hookWords = hook.split(" ");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F9F6EC",
        backgroundImage: "radial-gradient(rgba(14, 59, 38, 0.15) 1.5px, transparent 1.5px)",
        backgroundSize: "28px 28px",
        fontFamily,
        color: "#0E3B26",
      }}
    >
      <SketchAtmosphere isShort={isShort} />

      {/* Top Header with Pulsing Market Indicator */}
      <div style={{ position: "absolute", top: 44, left: 56, right: 56, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: -0.5 }}>algofolio.</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 23, padding: "8px 18px", border: "3px solid #0E3B26", borderRadius: 12, backgroundColor: "#F9F6EC" }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#2A9D8F", opacity: liveDotOpacity }} />
          <span>{marketBadge}</span>
        </div>
      </div>

      {/* Kinetic Word-by-Word Hook Banner + Hand-Drawn Squiggle Underline */}
      <div style={{ position: "absolute", top: isShort ? 132 : 108, left: 56, right: 56, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 12px", fontSize: isShort ? 46 : 40, fontWeight: 700, lineHeight: 1.18 }}>
          {hookWords.map((word, idx) => {
            const pop = spring({ frame: frame - idx * 3, fps, config: { damping: 12, stiffness: 180 } });
            return (
              <span key={idx} style={{ display: "inline-block", opacity: pop, transform: `translateY(${(1 - pop) * 18}px)` }}>
                {word}
              </span>
            );
          })}
        </div>
        <svg width="460" height="18" viewBox="0 0 460 18" style={{ marginTop: 4 }}>
          <path
            d="M 8 10 Q 115 2, 230 10 T 452 9"
            fill="none"
            stroke="#C84B31"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="460"
            strokeDashoffset={underlineDraw}
          />
        </svg>
      </div>

      {/* Synced Audio + Animated Sketch Scenes */}
      <Series>
        {sections.map((sec, idx) => (
          <Series.Sequence key={idx} durationInFrames={sec.durationInFrames}>
            <Scene section={sec} visual={visual} index={idx} total={sections.length} isShort={isShort} />
          </Series.Sequence>
        ))}
      </Series>

      {/* Bottom Hand-Drawn Progress Bar */}
      <div style={{ position: "absolute", bottom: 48, left: 56, right: 56, height: 16, border: "3px solid #0E3B26", borderRadius: 10, overflow: "hidden", backgroundColor: "#F9F6EC" }}>
        <div style={{ width: `${progressPct}%`, height: "100%", backgroundColor: "#8CA884" }} />
      </div>
    </AbsoluteFill>
  );
};
