import type { ReactNode } from "react";

interface OgFrameProps {
  sectionLabel: string;
  eyebrow: string;
  title: string;
  titleSize: number;
  japaneseName?: string | null;
  footerLeft: string;
  children?: ReactNode;
}

/** Shared 1200x630 Satori card shell matching the Anime Archive Open Graph style. */
export function OgFrame({
  sectionLabel,
  eyebrow,
  title,
  titleSize,
  japaneseName,
  footerLeft,
  children,
}: OgFrameProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0a0a0c",
        padding: 48,
        fontFamily: "Space Grotesk",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -260,
          left: -220,
          width: 840,
          height: 840,
          borderRadius: "50%",
          backgroundImage:
            "radial-gradient(circle, rgba(200, 56, 63, 0.3) 0%, rgba(200, 56, 63, 0) 65%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -280,
          right: -240,
          width: 880,
          height: 880,
          borderRadius: "50%",
          backgroundImage:
            "radial-gradient(circle, rgba(47, 159, 175, 0.16) 0%, rgba(47, 159, 175, 0) 65%)",
        }}
      />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          border: "1px solid #26262e",
          padding: "44px 56px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: "#d95c64",
              fontSize: 15,
              letterSpacing: "0.3em",
              textTransform: "uppercase",
            }}
          >
            <div style={{ width: 7, height: 7, backgroundColor: "#c8383f" }} />
            ANIME ARCHIVE
          </div>
          <div
            style={{
              color: "#6e6760",
              fontSize: 13,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
            }}
          >
            {sectionLabel}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            minHeight: 0,
          }}
        >
          <div
            style={{
              color: "#d95c64",
              fontSize: 18,
              letterSpacing: "0.32em",
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              color: "#f1ece5",
              fontSize: titleSize,
              lineHeight: 1.08,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              marginTop: 18,
              width: "100%",
            }}
          >
            {title}
          </div>
          {japaneseName ? (
            <div
              style={{
                color: "#a39c94",
                fontSize: 30,
                letterSpacing: "0.02em",
                marginTop: 14,
                fontFamily: "'Noto Serif JP', serif",
              }}
            >
              {japaneseName}
            </div>
          ) : null}
          {children}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              color: "#6e6760",
              fontSize: 13,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
            }}
          >
            {footerLeft}
          </div>
          <div
            style={{
              color: "#6e6760",
              fontSize: 13,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
            }}
          >
            ANIME ARCHIVE
          </div>
        </div>
      </div>
    </div>
  );
}
