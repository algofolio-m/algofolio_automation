import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const MODES = ["orderbook", "myth_fact", "emotion", "risk_ladder", "pipeline", "equity"] as const;
type VisualMode = (typeof MODES)[number];

function resolveMode(visual: string | undefined, sceneIndex: number): VisualMode {
  const map: Record<string, VisualMode[]> = {
    orderbook_sketch: ["orderbook", "pipeline", "equity"],
    myth_vs_fact: ["myth_fact", "pipeline", "equity"],
    emotion_chart: ["emotion", "risk_ladder", "equity"],
    risk_ladder: ["risk_ladder", "orderbook", "equity"],
    architecture_diagram: ["pipeline", "orderbook", "equity"],
    ui_flow: ["pipeline", "risk_ladder", "equity"],
    ui_steps: ["pipeline", "risk_ladder", "equity"],
    latency_bar: ["pipeline", "orderbook", "emotion"],
    comparison_sketch: ["emotion", "myth_fact", "equity"],
    split_screen: ["myth_fact", "equity", "pipeline"],
    three_cards: ["orderbook", "risk_ladder", "pipeline"],
    equity_curve: ["equity", "risk_ladder", "pipeline"],
    historical_sma: ["equity", "risk_ladder", "orderbook"],
    pie_rebalance: ["risk_ladder", "equity", "pipeline"],
  };
  const seq = (visual && map[visual]) || MODES;
  return seq[sceneIndex % seq.length];
}

export const SketchVisual: React.FC<{
  visual?: string;
  sceneIndex: number;
  width: number;
  height: number;
}> = ({ visual, sceneIndex, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mode = resolveMode(visual, sceneIndex);

  // 1. LIVE ORDERBOOK & SLIPPAGE GAP
  if (mode === "orderbook") {
    const bids = [165, 220, 145, 250];
    const asks = [140, 210, 185, 130];
    const gapPop = spring({ frame: frame - 30, fps, config: { damping: 10, stiffness: 160 } });
    const shake = frame > 30 && frame < 44 ? Math.sin(frame * 2.8) * 4 : 0;

    return (
      <svg viewBox="0 0 640 300" width={width} height={height} style={{ overflow: "visible" }}>
        <text x="150" y="34" textAnchor="middle" fill="#0E3B26" fontSize="22" fontWeight="700">BUY ORDERS (BID)</text>
        <text x="490" y="34" textAnchor="middle" fill="#C84B31" fontSize="22" fontWeight="700">SELL ORDERS (ASK)</text>

        {bids.map((w, i) => {
          const animW = interpolate(frame, [i * 5, 25 + i * 5], [0, w], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const pulse = Math.sin(frame * 0.14 + i) * 10;
          return (
            <rect
              key={`b-${i}`} x={290 - (animW + pulse)} y={56 + i * 52} width={Math.max(12, animW + pulse)} height="36" rx="6" fill="#8CA884" stroke="#0E3B26" strokeWidth="3" /> ); })}  {asks.map((w, i) => { const animW = interpolate(frame, [i * 5, 25 + i * 5], [0, w], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); const pulse = Math.cos(frame * 0.14 + i) * 10; return ( <rect key={`a-${i}`}
              x={350}
              y={56 + i * 52}
              width={Math.max(12, animW + pulse)}
              height="36"
              rx="6"
              fill="#E07A5F"
              stroke="#0E3B26"
              strokeWidth="3"
            />
          );
        })}

        {/* Slippage Gap Callout */}
        <g transform={`translate(${320 + shake}, 150) scale(${gapPop})`}>
          <rect x="-105" y="-34" width="210" height="68" rx="12" fill="#F9F6EC" stroke="#C84B31" strokeWidth="4" />
          <text x="0" y="-4" textAnchor="middle" fill="#C84B31" fontSize="22" fontWeight="700">SLIPPAGE GAP</text>
          <text x="0" y="20" textAnchor="middle" fill="#0E3B26" fontSize="17" fontWeight="700">Expected vs. Actual Fill</text>
        </g>
      </svg>
    );
  }

  // 2. SLAMMING MYTH vs. FACT RUBBER STAMP
  if (mode === "myth_fact") {
    const stampScale = spring({ frame: frame - 12, fps, config: { damping: 9, stiffness: 200 } });
    const factDraw = interpolate(frame, [28, 60], [420, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const checkScale = spring({ frame: frame - 42, fps, config: { damping: 11 } });

    return (
      <svg viewBox="0 0 640 300" width={width} height={height} style={{ overflow: "visible" }}>
        {/* Left Card: MYTH */}
        <rect x="25" y="30" width="275" height="235" rx="14" fill="rgba(224,122,95,0.14)" stroke="#0E3B26" strokeWidth="3.5" strokeDasharray="8 6" />
        <text x="162" y="105" textAnchor="middle" fill="#0E3B26" fontSize="24" fontWeight="700">"Instant Riches"</text>
        <text x="162" y="140" textAnchor="middle" fill="#0E3B26" fontSize="20">Zero-risk autopilot</text>
        <g transform={`translate(162, 185) rotate(-14) scale(${stampScale * 1.1})`}> <rect x="-82" y="-30" width="164" height="58" rx="8" fill="none" stroke="#C84B31" strokeWidth="5" /> <text x="0" y="9" textAnchor="middle" fill="#C84B31" fontSize="34" fontWeight="700">MYTH</text> </g>  {/* Right Card: FACT */} <rect x="340" y="30" width="275" height="235" rx="14" fill="rgba(140,168,132,0.22)" stroke="#0E3B26" strokeWidth="3.5" /> <text x="477" y="105" textAnchor="middle" fill="#0E3B26" fontSize="24" fontWeight="700">Rule Discipline</text> <text x="477" y="140" textAnchor="middle" fill="#0E3B26" fontSize="20">Tested + Risk Capped</text> <ellipse cx="477" cy="192" rx="86" ry="34" fill="none" stroke="#0E3B26" strokeWidth="4.5" strokeDasharray="420" strokeDashoffset={factDraw} /> <g transform={`translate(477, 200) scale(${checkScale})`}>
          <text x="0" y="0" textAnchor="middle" fill="#0E3B26" fontSize="30" fontWeight="700">FACT</text>
        </g>
      </svg>
    );
  }

  // 3. PANIC ECG vs. CALM ALGO SIGNAL
  if (mode === "emotion") {
    const ecgLen = 620;
    const ecgDraw = interpolate(frame, [5, 55], [ecgLen, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const algoDraw = interpolate(frame, [25, 70], [540, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const heartbeat = 1 + Math.sin(frame * 0.45) * 0.14;

    return (
      <svg viewBox="0 0 640 300" width={width} height={height} style={{ overflow: "visible" }}>
        <text x="36" y="42" fill="#C84B31" fontSize="23" fontWeight="700">Manual Panic &amp; FOMO Spikes</text>
        <path
          d="M 36 105 L 110 105 L 135 55 L 160 148 L 185 68 L 210 135 L 245 105 L 320 105 L 348 45 L 378 152 L 408 62 L 440 120 L 590 105"
          fill="none"
          stroke="#C84B31"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={ecgLen}
          strokeDashoffset={ecgDraw}
        />
        <circle cx="590" cy="105" r={8 * heartbeat} fill="#C84B31" />

        <text x="36" y="200" fill="#0E3B26" fontSize="23" fontWeight="700">Algofolio Rule-Based Execution</text>
        <path
          d="M 36 250 L 180 250 L 200 225 L 380 225 L 400 205 L 590 205"
          fill="none"
          stroke="#0E3B26"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="540"
          strokeDashoffset={algoDraw}
        />
        <circle cx="590" cy="205" r="9" fill="#8CA884" stroke="#0E3B26" strokeWidth="3.5" />
      </svg>
    );
  }

  // 4. RATCHETING TRAILING STOP-LOSS SHIELD
  if (mode === "risk_ladder") {
    const candles = [
      { x: 95, y: 185, h: 65, up: true },
      { x: 185, y: 145, h: 70, up: true },
      { x: 275, y: 110, h: 65, up: true },
      { x: 365, y: 125, h: 50, up: false },
      { x: 455, y: 75, h: 75, up: true },
      { x: 545, y: 48, h: 65, up: true },
    ];
    const stopStep = interpolate(frame, [15, 75], [235, 128], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return (
      <svg viewBox="0 0 640 300" width={width} height={height} style={{ overflow: "visible" }}>
        <path d="M 40 20 L 40 270 L 610 270" fill="none" stroke="#0E3B26" strokeWidth="4" strokeLinecap="round" />

        {candles.map((c, i) => {
          const s = spring({ frame: frame - i * 7, fps, config: { damping: 12 } });
          return (
            <g key={i} transform={`translate(${c.x},${c.y + c.h / 2}) scale(1, ${s}) translate(${-c.x}, ${-(c.y + c.h / 2)})`}> <line x1={c.x} y1={c.y - 20} x2={c.x} y2={c.y + c.h + 20} stroke="#0E3B26" strokeWidth="3.5" /> <rect x={c.x - 18} y={c.y} width="36" height={c.h} rx="5" fill={c.up ? "#8CA884" : "#E07A5F"} stroke="#0E3B26" strokeWidth="3.5" /> </g> ); })}  {/* Rising Trailing Stop-Loss Line */} <line x1="45" y1={stopStep} x2="605" y2={stopStep} stroke="#C84B31" strokeWidth="4.5" strokeDasharray="12 8" /> <g transform={`translate(490, ${stopStep - 24})`}>
          <rect x="-85" y="-18" width="195" height="36" rx="8" fill="#F9F6EC" stroke="#C84B31" strokeWidth="3" />
          <text x="12" y="6" textAnchor="middle" fill="#C84B31" fontSize="19" fontWeight="700">Trailing Stop Floor</text>
        </g>
      </svg>
    );
  }

  // 5. LIVE ALGO DATA-PACKET PIPELINE
  if (mode === "pipeline") {
    const packet1X = 165 + ((frame * 6) % 105);
    const packet2X = 375 + (((frame + 12) * 6) % 105);
    const n1 = spring({ frame, fps, config: { damping: 12 } });
    const n2 = spring({ frame: frame - 10, fps, config: { damping: 12 } });
    const n3 = spring({ frame: frame - 20, fps, config: { damping: 12 } });

    return (
      <svg viewBox="0 0 640 300" width={width} height={height} style={{ overflow: "visible" }}>
        {/* Connecting Wires */}
        <line x1="165" y1="150" x2="270" y2="150" stroke="#0E3B26" strokeWidth="4" strokeDasharray="8 8" />
        <line x1="375" y1="150" x2="480" y2="150" stroke="#0E3B26" strokeWidth="4" strokeDasharray="8 8" />

        {/* Animated Data Packets */}
        <circle cx={packet1X} cy="150" r="10" fill="#E9C46A" stroke="#0E3B26" strokeWidth="3" />
        <circle cx={packet2X} cy="150" r="10" fill="#8CA884" stroke="#0E3B26" strokeWidth="3" />

        {/* Node 1 */}
        <g transform={`translate(95, 150) scale(${n1})`}> <rect x="-70" y="-58" width="140" height="116" rx="14" fill="#F9F6EC" stroke="#0E3B26" strokeWidth="4" /> <text x="0" y="-6" textAnchor="middle" fill="#0E3B26" fontSize="22" fontWeight="700">1. RULES</text> <text x="0" y="24" textAnchor="middle" fill="#0E3B26" fontSize="17">Entry + SL</text> </g>  {/* Node 2 */} <g transform={`translate(322, 150) scale(${n2})`}>
          <rect x="-78" y="-68" width="156" height="136" rx="16" fill="rgba(140,168,132,0.35)" stroke="#0E3B26" strokeWidth="4" />
          <text x="0" y="-8" textAnchor="middle" fill="#0E3B26" fontSize="24" fontWeight="700">algofolio.</text>
          <text x="0" y="24" textAnchor="middle" fill="#C84B31" fontSize="18" fontWeight="700">12ms Engine</text>
        </g>

        {/* Node 3 */}
        <g transform={`translate(545, 150) scale(${n3})`}>
          <rect x="-70" y="-58" width="140" height="116" rx="14" fill="#F9F6EC" stroke="#0E3B26" strokeWidth="4" />
          <text x="0" y="-6" textAnchor="middle" fill="#0E3B26" fontSize="22" fontWeight="700">BROKER</text>
          <text x="0" y="24" textAnchor="middle" fill="#0E3B26" fontSize="17">NSE / BSE</text>
        </g>
      </svg>
    );
  }

  // 6. SELF-DRAWING EQUITY CURVE + MOVING FOUNTAIN PEN
  const pathLen = 820;
  const progress = interpolate(frame, [5, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const draw = pathLen * (1 - progress);
  const penX = interpolate(progress, [0, 0.25, 0.55, 0.8, 1], [60, 195, 325, 455, 580]);
  const penY = interpolate(progress, [0, 0.25, 0.55, 0.8, 1], [235, 175, 185, 105, 58]);
  const badgePop = spring({ frame: frame - 52, fps, config: { damping: 11 } });

  return (
    <svg viewBox="0 0 640 300" width={width} height={height} style={{ overflow: "visible" }}>
      {[75, 140, 205].map((y, i) => (
        <line key={i} x1="45" y1={y} x2="600" y2={y} stroke="rgba(14,59,38,0.14)" strokeWidth="2" strokeDasharray="6 6" />
      ))}
      <path d="M 45 25 L 45 265 L 605 265" fill="none" stroke="#0E3B26" strokeWidth="4" strokeLinecap="round" />

      <path
        d="M 60 235 Q 130 215, 195 175 T 325 185 T 455 105 T 580 58"
        fill="none"
        stroke="#0E3B26"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={pathLen}
        strokeDashoffset={draw}
      />

      <g transform={`translate(${penX}, ${penY}) rotate(-32)`}>
        <polygon points="0,0 16,-28 28,-16" fill="#E9C46A" stroke="#0E3B26" strokeWidth="3" />
        <rect x="18" y="-58" width="16" height="36" rx="3" fill="#0E3B26" transform="rotate(45 22 -22)" />
      </g>

      <g transform={`translate(470, 56) scale(${badgePop})`}>
        <rect x="-80" y="-22" width="165" height="38" rx="10" fill="#8CA884" stroke="#0E3B26" strokeWidth="3" />
        <text x="2" y="4" textAnchor="middle" fill="#0E3B26" fontSize="19" fontWeight="700">Consistent Edge</text>
      </g>
    </svg>
  );
};
