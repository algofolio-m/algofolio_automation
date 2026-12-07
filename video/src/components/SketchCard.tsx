import React, { useMemo } from "react";
import rough from "roughjs";
import { useCurrentFrame } from "remotion";

export const SketchCard: React.FC<{
  width: number;
  height: number;
  fill?: string;
  children: React.ReactNode;
}> = ({ width, height, fill = "rgba(140, 168, 132, 0.22)", children }) => {
  const frame = useCurrentFrame();
  const boilSeed = (Math.floor(frame / 6) % 3) + 1;

  const paths = useMemo(() => {
    const gen = rough.generator();
    const drawable = gen.rectangle(8, 8, width - 16, height - 16, {
      stroke: "#0E3B26",
      strokeWidth: 3,
      roughness: 1.8,
      bowing: 1.4,
      fill,
      fillStyle: "hachure",
      hachureAngle: -41,
      hachureGap: 10,
      seed: boilSeed,
    });
    return gen.toPaths(drawable);
  }, [width, height, fill, boilSeed]);

  return (
    <div style={{ position: "relative", width, height }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {paths.map((p, i) => (
          <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill={p.fill} strokeLinecap="round" />
        ))}
      </svg>
      <div style={{ position: "relative", zIndex: 1, padding: 36, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  );
};
