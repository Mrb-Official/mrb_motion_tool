import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Mo } from "../../mrb-motion/src/components/Mo";
import { hexToRgba, resolveTheme } from "../theme";
import type { BrandConfig, PhoneUiConfig } from "../types";

const REALISTIC_W = 406;
const REALISTIC_H = 812;
const PLAYSTORE_W = 500;
const PLAYSTORE_H = 740;

const HeartIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill={color}>
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

const CommentIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const ShareIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2L11 13" />
    <path d="M22 2L15 22l-4-9-9-4z" />
  </svg>
);

const VisualBars: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 7, height: 38 }}>
      {[0, 1, 2, 3, 4].map((idx) => {
        const h = 14 + Math.abs(Math.sin((frame + idx * 9) / 10)) * 24;
        return (
          <div
            key={idx}
            style={{
              width: 8,
              height: h,
              borderRadius: 4,
              background: idx % 2 === 0 ? color : hexToRgba(color, 0.45),
            }}
          />
        );
      })}
    </div>
  );
};

/** Bold, minimal, high-visual screen content inside the realistic phone frame (zero small text). */
const ScreenBody: React.FC<{
  phone: PhoneUiConfig;
  brand?: BrandConfig;
}> = ({ phone, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = resolveTheme(brand);
  const variant = phone.variant ?? "reel";
  const playPct = interpolate(frame, [0, 90], [26, 98], { extrapolateRight: "clamp" });
  const tap = spring({ frame: frame - 34, fps, config: { damping: 14, stiffness: 140 } });

  if (variant === "chat") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "12px 20px 22px", gap: 16 }}>
        <div
          style={{
            background: "#F7F6F1",
            borderRadius: 20,
            padding: "14px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Mo size={48} />
            <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 22, color: t.text }}>
              {phone.headerTitle || "Mo"}
            </div>
          </div>
          <div style={{ width: 13, height: 13, borderRadius: "50%", background: t.clay }} />
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
          {(
            phone.messages || [
              { from: "user", text: "/reel 3 hooks" },
              {
                from: "mo",
                text: "Ready!",
                attachment: { title: "reel.mp4", meta: "" },
              },
            ]
          ).map((msg, idx) => {
            const p = spring({ frame: frame - (8 + idx * 14), fps, config: { damping: 200 }, durationInFrames: 20 });
            const isUser = msg.from === "user";
            return (
              <div
                key={idx}
                style={{
                  alignSelf: isUser ? "flex-end" : "flex-start",
                  maxWidth: "90%",
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
                  background: isUser ? t.clayDark : "#F7F6F1",
                  color: isUser ? "#FFFFFF" : t.text,
                  borderRadius: 22,
                  padding: "16px 20px",
                  fontSize: 22,
                  fontWeight: 700,
                  lineHeight: 1.3,
                  fontFamily: isUser ? t.fonts.display : t.fonts.body,
                }}
              >
                <div>{msg.text}</div>
                {msg.attachment ? (
                  <div
                    style={{
                      marginTop: 14,
                      background: "#FFFFFF",
                      borderRadius: 16,
                      padding: "14px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: t.clay,
                        color: "#FFFFFF",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 18,
                        fontWeight: 800,
                      }}
                    >
                      ▶
                    </div>
                    <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 20, color: t.text }}>
                      {msg.attachment.title}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: t.clayDark,
            color: "#FFFFFF",
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: 21,
            textAlign: "center",
            padding: "16px 18px",
            borderRadius: 18,
          }}
        >
          {phone.ctaLabel || "Share Video"}
        </div>
      </div>
    );
  }

  if (variant === "app") {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "14px 20px 22px", gap: 16 }}>
        <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 26, color: t.text }}>
          {phone.headerTitle || "Ready"}
        </div>
        <div style={{ background: "#F7F6F1", borderRadius: 24, padding: "24px 22px" }}>
          <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 60, color: t.clayDark, lineHeight: 1 }}>
            {phone.metricValue || "100%"}
          </div>
          <div style={{ marginTop: 10, fontSize: 22, fontWeight: 700, color: t.text }}>
            {phone.metricLabel || phone.screenTitle}
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          {(phone.checklist || ["Captions synced", "Audio balanced", "Pack ready"]).slice(0, 3).map((item, idx) => {
            const p = spring({ frame: frame - (12 + idx * 8), fps, config: { damping: 200 }, durationInFrames: 18 });
            return (
              <div
                key={idx}
                style={{
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-14, 0])}px)`,
                  background: "#F7F6F1",
                  borderRadius: 18,
                  padding: "15px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  fontSize: 21,
                  fontWeight: 700,
                  color: t.text,
                }}
              >
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 9,
                    background: t.clay,
                    color: "#FFFFFF",
                    fontSize: 17,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✓
                </span>
                <span>{item}</span>
              </div>
            );
          })}
        </div>
        <div
          style={{
            background: t.clayDark,
            color: "#FFFFFF",
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: 21,
            textAlign: "center",
            padding: "15px 18px",
            borderRadius: 18,
          }}
        >
          {phone.ctaLabel || "Export MP4"}
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "10px 18px 20px", gap: 14 }}>
      {/* Visual header: Mo avatar + kinetic bars */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 4px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: t.clay,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontFamily: t.fonts.display,
              fontWeight: 800,
              fontSize: 19,
            }}
          >
            M
          </div>
          <span style={{ fontFamily: t.fonts.display, fontSize: 20, fontWeight: 800, color: t.text }}>
            {phone.handle || "@mrb.motion"}
          </span>
        </div>
        <VisualBars color={t.clay} />
      </div>

      {/* Motion-first soft visual stage inside phone */}
      <div
        style={{
          flex: 1,
          background: "#F7F6F1",
          borderRadius: 28,
          padding: "24px 22px 20px",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: 38,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: t.text,
            maxWidth: 276,
          }}
        >
          {phone.screenTitle}
        </div>

        {/* Crisp vector action icons */}
        <div
          style={{
            position: "absolute",
            right: 14,
            bottom: 102,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          {[
            <HeartIcon key="h" color={t.clayDark} />,
            <CommentIcon key="c" color={t.charcoal} />,
            <ShareIcon key="s" color={t.charcoal} />,
          ].map((icon, idx) => (
            <div
              key={idx}
              style={{
                width: 48,
                height: 48,
                borderRadius: 15,
                background: "#FFFFFF",
                boxShadow: "0 8px 18px -10px rgba(31,30,29,.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {icon}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ alignSelf: "flex-start" }}>
            <Mo size={132} />
          </div>
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 18,
              padding: "12px 16px",
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              fontSize: 22,
              fontWeight: 800,
              color: t.text,
              boxShadow: "0 10px 22px -14px rgba(31,30,29,.18)",
            }}
          >
            {(phone.captionLine || "One line video")
              .split(" ")
              .slice(0, 4)
              .map((word, wIdx, arr) => {
                const activeIdx = Math.floor((frame / 12) % Math.max(1, arr.length));
                const active = wIdx === activeIdx;
                return (
                  <span
                    key={wIdx}
                    style={{
                      padding: "2px 9px",
                      borderRadius: 9,
                      background: active ? t.clayDark : "transparent",
                      color: active ? "#FFFFFF" : t.text,
                    }}
                  >
                    {word}
                  </span>
                );
              })}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ height: 6, borderRadius: 3, background: t.line }}>
          <div style={{ width: `${playPct}%`, height: "100%", borderRadius: 3, background: t.clay }} />
        </div>
        <div
          style={{
            background: t.clayDark,
            color: "#FFFFFF",
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: 21,
            textAlign: "center",
            padding: "14px 16px",
            borderRadius: 16,
            transform: `scale(${1 - 0.04 * Math.sin(tap * Math.PI)})`,
          }}
        >
          {phone.ctaLabel || "Export MP4"}
        </div>
      </div>
    </div>
  );
};

/** Version 1: Fully realistic metallic smartphone hardware render. */
const RealisticPhoneMockup: React.FC<{
  phone: PhoneUiConfig;
  brand?: BrandConfig;
  scale?: number;
}> = ({ phone, brand, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = resolveTheme(brand);

  const enter = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 110 } });
  const floatY = Math.sin(frame / 18) * 5;

  return (
    <div style={{ width: REALISTIC_W * scale, height: REALISTIC_H * scale, position: "relative", flexShrink: 0 }}>
      <div
        style={{
          width: REALISTIC_W,
          height: REALISTIC_H,
          transformOrigin: "top left",
          transform: `scale(${scale}) translateY(${interpolate(enter, [0, 1], [32, 0]) + floatY}px)`,
          opacity: enter,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -4,
            top: 132,
            width: 5,
            height: 30,
            borderRadius: "3px 0 0 3px",
            background: "#4A4640",
            border: "1px solid #1E1C1A",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -4,
            top: 184,
            width: 5,
            height: 54,
            borderRadius: "3px 0 0 3px",
            background: "#4A4640",
            border: "1px solid #1E1C1A",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -4,
            top: 252,
            width: 5,
            height: 54,
            borderRadius: "3px 0 0 3px",
            background: "#4A4640",
            border: "1px solid #1E1C1A",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -4,
            top: 204,
            width: 5,
            height: 78,
            borderRadius: "0 3px 3px 0",
            background: "#4A4640",
            border: "1px solid #1E1C1A",
          }}
        />

        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 56,
            padding: 4,
            background: "#35322E",
            border: "2px solid #5B564E",
            boxShadow: "inset 0 0 0 2px #1C1A18, 0 18px 36px -14px rgba(24,22,20,.26)",
            display: "flex",
            position: "relative",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 82, width: 4, height: 6, background: "#736D63" }} />
          <div style={{ position: "absolute", right: 0, top: 82, width: 4, height: 6, background: "#736D63" }} />
          <div style={{ position: "absolute", left: 0, bottom: 82, width: 4, height: 6, background: "#736D63" }} />
          <div style={{ position: "absolute", right: 0, bottom: 82, width: 4, height: 6, background: "#736D63" }} />

          <div
            style={{
              flex: 1,
              borderRadius: 50,
              background: "#0F0E0D",
              padding: 11,
              display: "flex",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
            }}
          >
            <div
              style={{
                flex: 1,
                background: "#FFFFFF",
                borderRadius: 40,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                position: "relative",
              }}
            >
              {/* Clean status bar */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 22px 10px",
                  fontFamily: t.fonts.display,
                  fontSize: 17,
                  fontWeight: 800,
                  color: t.charcoal,
                }}
              >
                <span>9:41</span>
                <div
                  style={{
                    width: 118,
                    height: 29,
                    borderRadius: 999,
                    background: "#080808",
                    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 10px 0 28px",
                  }}
                >
                  <div style={{ width: 28, height: 3, borderRadius: 2, background: "#232220" }} />
                  <div
                    style={{
                      width: 15,
                      height: 15,
                      borderRadius: "50%",
                      background: "#161822",
                      border: "1.5px solid #2A2E3F",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#5B78FF", opacity: 0.7 }} />
                  </div>
                </div>
                <svg width="24" height="14" viewBox="0 0 21 12" fill="none">
                  <rect x="0.75" y="1" width="16.5" height="10" rx="2.5" stroke={t.charcoal} strokeWidth="1.5" />
                  <rect x="2.5" y="2.8" width="12" height="6.4" rx="1" fill={t.clay} />
                  <rect x="18" y="4" width="2" height="4" rx="1" fill={t.charcoal} />
                </svg>
              </div>

              <ScreenBody phone={phone} brand={brand} />

              <div style={{ paddingBottom: 10, display: "flex", justifyContent: "center" }}>
                <div style={{ width: 124, height: 5, borderRadius: 3, background: hexToRgba(t.charcoal, 0.25) }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Version 2: Frameless Duolingo Play Store screenshot style — NO phone body, big visuals & tactile cards. */
const PlayStoreCardShowcase: React.FC<{
  phone: PhoneUiConfig;
  brand?: BrandConfig;
  scale?: number;
}> = ({ phone, brand, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = resolveTheme(brand);
  const variant = phone.variant ?? "reel";

  const mainEnter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 120 } });
  const stickerA = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 140 } });
  const stickerB = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 140 } });
  const tap = spring({ frame: frame - 34, fps, config: { damping: 14, stiffness: 150 } });
  const progress = phone.progressPct ?? Math.round(interpolate(frame, [0, 75], [35, 92], { extrapolateRight: "clamp" }));

  const captionWords = (phone.captionLine || "One line three formats").split(" ").slice(0, 4);
  const activeWordIdx = Math.floor((frame / 12) % Math.max(1, captionWords.length));

  return (
    <div style={{ width: PLAYSTORE_W * scale, height: PLAYSTORE_H * scale, position: "relative", flexShrink: 0 }}>
      <div
        style={{
          width: PLAYSTORE_W,
          height: PLAYSTORE_H,
          transformOrigin: "top left",
          transform: `scale(${scale})`,
          position: "relative",
        }}
      >
        {/* Top-left floating sticker badge */}
        <div
          style={{
            position: "absolute",
            left: -10,
            top: 12,
            zIndex: 4,
            opacity: stickerA,
            transform: `scale(${stickerA}) rotate(-4deg)`,
            background: t.amber,
            color: t.charcoal,
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: 22,
            padding: "12px 22px",
            borderRadius: 20,
            border: `2.5px solid ${t.charcoal}`,
            borderBottom: `6px solid ${t.charcoal}`,
            boxShadow: "0 14px 26px -14px rgba(31,30,29,.3)",
          }}
        >
          {phone.floatingTag || "1-LINE VIDEO"}
        </div>

        {/* Top-right Mo mascot popping off the card */}
        <div
          style={{
            position: "absolute",
            right: -8,
            top: -16,
            zIndex: 4,
            display: "flex",
            alignItems: "center",
            gap: 10,
            opacity: stickerB,
            transform: `translateY(${interpolate(stickerB, [0, 1], [18, 0])}px)`,
          }}
        >
          {phone.mascotTip ? (
            <div
              style={{
                background: "#FFFFFF",
                border: `2.5px solid ${t.line}`,
                borderBottom: `5px solid #D3CEC0`,
                borderRadius: 18,
                padding: "10px 18px",
                fontFamily: t.fonts.display,
                fontWeight: 800,
                fontSize: 20,
                color: t.text,
              }}
            >
              {phone.mascotTip}
            </div>
          ) : null}
          <Mo size={120} />
        </div>

        {/* Main Frameless App UI Card */}
        <div
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            top: 86,
            bottom: 38,
            opacity: mainEnter,
            transform: `translateY(${interpolate(mainEnter, [0, 1], [28, 0])}px)`,
            background: "#FFFFFF",
            border: `2.5px solid ${t.line}`,
            borderBottom: `10px solid #D3CEC0`,
            borderRadius: 36,
            padding: "30px 30px 28px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {/* Duolingo-style segmented progress bar */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ flex: 1, height: 20, borderRadius: 999, background: "#F1EFE8", overflow: "hidden" }}>
              <div
                style={{
                  width: `${progress}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: t.clay,
                }}
              />
            </div>
            <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 22, color: t.clayDark }}>
              {progress}%
            </div>
          </div>

          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 800,
              fontSize: 42,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: t.text,
            }}
          >
            {phone.screenTitle}
          </div>

          {variant === "chat" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {(
                phone.messages || [
                  { from: "user", text: "/reel 3 hooks" },
                  { from: "mo", text: "Video ready!", attachment: { title: "reel.mp4", meta: "" } },
                ]
              ).map((msg, idx) => {
                const isUser = msg.from === "user";
                return (
                  <div
                    key={idx}
                    style={{
                      alignSelf: isUser ? "flex-end" : "flex-start",
                      maxWidth: "90%",
                      background: isUser ? t.charcoal : "#F7F6F1",
                      color: isUser ? "#FFFFFF" : t.text,
                      borderBottom: `5px solid ${isUser ? "#141312" : "#D3CEC0"}`,
                      borderRadius: 20,
                      padding: "16px 20px",
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    <div>{msg.text}</div>
                    {msg.attachment ? (
                      <div style={{ marginTop: 8, fontSize: 20, fontFamily: t.fonts.display, color: t.clayDark }}>
                        ▶ {msg.attachment.title}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : variant === "app" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(phone.checklist || ["Safe zones clear", "Captions synced", "Pack ready"]).slice(0, 3).map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "#F7F6F1",
                    borderBottom: `5px solid #D3CEC0`,
                    borderRadius: 18,
                    padding: "15px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    fontSize: 22,
                    fontWeight: 700,
                    color: t.text,
                  }}
                >
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 9,
                      background: t.clay,
                      color: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 17,
                    }}
                  >
                    ✓
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                background: "#F7F6F1",
                borderRadius: 24,
                padding: "20px 18px",
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              {captionWords.map((word, wIdx) => {
                const active = wIdx === activeWordIdx;
                return (
                  <div
                    key={wIdx}
                    style={{
                      padding: "11px 18px",
                      borderRadius: 16,
                      fontFamily: t.fonts.display,
                      fontWeight: 800,
                      fontSize: 25,
                      background: active ? t.clay : "#FFFFFF",
                      color: active ? "#FFFFFF" : t.text,
                      border: `2px solid ${active ? t.clayDark : t.line}`,
                      borderBottom: `5px solid ${active ? "#9E4627" : "#D3CEC0"}`,
                    }}
                  >
                    {word}
                  </div>
                );
              })}
            </div>
          )}

          <div
            style={{
              background: t.clay,
              color: "#FFFFFF",
              fontFamily: t.fonts.display,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "0.04em",
              textAlign: "center",
              padding: "17px 20px",
              borderRadius: 20,
              border: `2px solid ${t.clayDark}`,
              borderBottom: `7px solid #964124`,
              transform: `translateY(${Math.sin(tap * Math.PI) * 3}px)`,
            }}
          >
            {(phone.ctaLabel || "EXPORT VIDEO").toUpperCase()}
          </div>
        </div>

        {/* Bottom-right floating metric badge */}
        <div
          style={{
            position: "absolute",
            right: -6,
            bottom: 10,
            zIndex: 4,
            opacity: stickerB,
            transform: `scale(${stickerB}) rotate(4deg)`,
            background: "#FFFFFF",
            border: `2.5px solid ${t.clay}`,
            borderBottom: `6px solid ${t.clayDark}`,
            borderRadius: 20,
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 16px 30px -16px rgba(31,30,29,.25)",
          }}
        >
          <span style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 26, color: t.clayDark }}>
            {phone.metricValue || "100%"}
          </span>
          <span style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 20, color: t.text }}>
            {phone.metricLabel || "READY"}
          </span>
        </div>
      </div>
    </div>
  );
};

/** Dual Phone UI Showcase: supports `realistic` hardware phone AND `playstore` frameless Duolingo-style cards. */
export const PhoneMockup: React.FC<{
  phone: PhoneUiConfig;
  brand?: BrandConfig;
  scale?: number;
}> = ({ phone, brand, scale = 1 }) => {
  if (phone.frameStyle === "playstore") {
    return <PlayStoreCardShowcase phone={phone} brand={brand} scale={scale} />;
  }
  return <RealisticPhoneMockup phone={phone} brand={brand} scale={scale} />;
};
