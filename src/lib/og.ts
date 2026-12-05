import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs/promises";
import path from "node:path";
import { logo } from "@/components/logo";

export interface OgImageOptions {
  title: string;
  description?: string;
  section?: string;
  badge?: string;
}

// In-memory cache for base fonts so they are read from disk only once
let interRegularBuffer: Buffer | null = null;
let interMediumBuffer: Buffer | null = null;

async function loadBaseFonts() {
  if (!interRegularBuffer || !interMediumBuffer) {
    const fontsDir = path.resolve(process.cwd(), "src/pages/og/_fonts");
    const [regular, medium] = await Promise.all([
      fs.readFile(path.join(fontsDir, "Inter-Regular.ttf")),
      fs.readFile(path.join(fontsDir, "Inter-Medium.ttf")),
    ]);
    interRegularBuffer = regular;
    interMediumBuffer = medium;
  }
  return {
    regular: interRegularBuffer,
    medium: interMediumBuffer,
  };
}

// Check if string contains Japanese characters (Hiragana, Katakana, CJK Unified Ideographs)
function hasJapanese(text: string): boolean {
  return /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(text);
}

// Dynamically fetch minimal font subset from Google Fonts for Japanese text
async function fetchJapaneseFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(text)}`;
    // Do not send modern browser User-Agent so Google Fonts serves TrueType (TTF) instead of WOFF2
    const cssResponse = await fetch(url);
    if (!cssResponse.ok) return null;
    const css = await cssResponse.text();
    const match = css.match(/src:\s*url\((https:\/\/[^)]+)\)/);
    if (match && match[1]) {
      const fontResponse = await fetch(match[1]);
      if (fontResponse.ok) {
        return await fontResponse.arrayBuffer();
      }
    }
  } catch (err) {
    console.warn("[OG] Could not load dynamic Japanese font, falling back to base font:", err);
  }
  return null;
}

/**
 * Generates a dynamic 1200x630 Open Graph PNG image buffer using Satori and Resvg.
 */
export async function generateOgImage(options: OgImageOptions): Promise<Uint8Array> {
  const { title, description, section, badge = "vx3 CLI v0.1" } = options;
  const baseFonts = await loadBaseFonts();

  const fonts: any[] = [
    {
      name: "Inter",
      data: baseFonts.regular,
      weight: 400,
      style: "normal",
    },
    {
      name: "Inter",
      data: baseFonts.medium,
      weight: 500,
      style: "normal",
    },
  ];

  // If title or description has Japanese glyphs, fetch dynamic subset
  const combinedText = `${title} ${description ?? ""} ${section ?? ""}`;
  if (hasJapanese(combinedText)) {
    const jpFontData = await fetchJapaneseFont(combinedText);
    if (jpFontData) {
      fonts.push({
        name: "Noto Sans JP",
        data: jpFontData,
        weight: 700,
        style: "normal",
      });
    }
  }

  // Visual layout for Satori
  const element = {
    type: "div",
    props: {
      style: {
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#0A0D12",
        color: "#F0F3F6",
        padding: "60px 80px",
        fontFamily: hasJapanese(combinedText) ? "Noto Sans JP, Inter, sans-serif" : "Inter, sans-serif",
        position: "relative",
        border: "1px solid #21262D",
      },
      children: [
        // Background ambient glow (subtle cyan/teal gradient at top right)
        {
          type: "div",
          props: {
            style: {
              position: "absolute",
              top: "-150px",
              right: "-150px",
              width: "500px",
              height: "500px",
              borderRadius: "500px",
              background: "radial-gradient(circle, rgba(0, 210, 180, 0.15) 0%, rgba(10, 13, 18, 0) 70%)",
            },
          },
        },

        // Top Brand Header Row
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              paddingBottom: "24px",
              borderBottom: "1px solid #21262D",
            },
            children: [
              // Logo + Brand Wordmark
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                  },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: {
                          width: "44px",
                          height: "44px",
                          borderRadius: "10px",
                          backgroundColor: "rgba(0, 210, 180, 0.12)",
                          border: "1px solid rgba(0, 210, 180, 0.3)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        },
                        children: [
                          {
                            type: "svg",
                            props: {
                              width: 26,
                              height: 26,
                              viewBox: `0 0 ${logo.width} ${logo.height}`,
                              children: logo.paths.map((d) => ({
                                type: "path",
                                props: { d, fill: "#00D2B4" },
                              })),
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: {
                          display: "flex",
                          alignItems: "baseline",
                        },
                        children: [
                          {
                            type: "span",
                            props: {
                              style: {
                                fontSize: "28px",
                                fontWeight: 700,
                                color: "#F0F3F6",
                              },
                              children: "vx",
                            },
                          },
                          {
                            type: "span",
                            props: {
                              style: {
                                fontSize: "28px",
                                fontWeight: 700,
                                color: "#00D2B4",
                              },
                              children: "3",
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              },

              // Badge on top right
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "6px 14px",
                    borderRadius: "20px",
                    backgroundColor: "#161B22",
                    border: "1px solid #262C36",
                    fontSize: "13px",
                    color: "#8B949E",
                  },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: {
                          width: "8px",
                          height: "8px",
                          borderRadius: "8px",
                          backgroundColor: "#00D2B4",
                        },
                      },
                    },
                    {
                      type: "span",
                      props: {
                        children: badge,
                      },
                    },
                  ],
                },
              },
            ],
          },
        },

        // Middle Content Area: Section Tag + Big Title + Description
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
              paddingTop: "20px",
              paddingBottom: "20px",
              gap: "14px",
            },
            children: [
              // Section Pill (if provided)
              section
                ? {
                    type: "div",
                    props: {
                      style: {
                        display: "flex",
                        alignSelf: "flex-start",
                        padding: "5px 14px",
                        borderRadius: "6px",
                        backgroundColor: "rgba(0, 210, 180, 0.1)",
                        border: "1px solid rgba(0, 210, 180, 0.25)",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#00D2B4",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      },
                      children: section,
                    },
                  }
                : undefined,

              // Main Title
              {
                type: "div",
                props: {
                  style: {
                    fontSize: title.length > 40 ? "46px" : "56px",
                    fontWeight: 700,
                    lineHeight: 1.18,
                    letterSpacing: "-0.025em",
                    color: "#F0F3F6",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  },
                  children: title,
                },
              },

              // Description (if provided)
              description
                ? {
                    type: "div",
                    props: {
                      style: {
                        fontSize: "20px",
                        lineHeight: 1.45,
                        color: "#8B949E",
                        marginTop: "8px",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        maxWidth: "960px",
                      },
                      children: description,
                    },
                  }
                : undefined,
            ].filter(Boolean),
          },
        },

        // Bottom Footer Bar
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              paddingTop: "20px",
              borderTop: "1px solid #21262D",
              fontSize: "15px",
              color: "#8B949E",
            },
            children: [
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  },
                  children: [
                    {
                      type: "span",
                      props: {
                        style: { color: "#F0F3F6", fontWeight: 600 },
                        children: "EVM Multi-Chain",
                      },
                    },
                    { type: "span", props: { children: "•" } },
                    { type: "span", props: { children: "Solidity Compiler VXC" } },
                    { type: "span", props: { children: "•" } },
                    { type: "span", props: { children: "Live Cockpit" } },
                  ],
                },
              },
              {
                type: "span",
                props: {
                  style: {
                    color: "#00D2B4",
                    fontWeight: 600,
                  },
                  children: "github.com/nk4dev/vx",
                },
              },
            ],
          },
        },
      ],
    },
  };

  // Render SVG with Satori
  let svg: string;
  try {
    svg = await satori(element as any, {
      width: 1200,
      height: 630,
      fonts,
    });
  } catch (err) {
    console.warn("[OG] Failed to render with extended fonts, falling back to base fonts:", err);
    svg = await satori(element as any, {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Inter",
          data: baseFonts.regular,
          weight: 400,
          style: "normal",
        },
        {
          name: "Inter",
          data: baseFonts.medium,
          weight: 500,
          style: "normal",
        },
      ],
    });
  }

  // Convert SVG to PNG with Resvg
  const resvg = new Resvg(svg, {
    fitTo: {
      mode: "width",
      value: 1200,
    },
  });

  const pngData = resvg.render();
  return pngData.asPng();
}
