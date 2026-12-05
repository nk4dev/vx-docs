import { config } from "virtual:nimbus/config";
import { generateOgImage } from "@/lib/og";

export const prerender = true;

// The site's default OG card
export async function GET() {
  const png = await generateOgImage({
    title: config.description || config.title,
    description: "Multi-chain EVM support, VXC Solidity compiler, real-time dev dashboard, and payment helpers.",
    badge: "vx3 CLI v0.1",
  });

  return new Response(png as unknown as BodyInit, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
