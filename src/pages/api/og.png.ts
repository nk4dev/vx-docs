import type { APIRoute } from "astro";
import { generateOgImage } from "@/lib/og";
import { config } from "virtual:nimbus/config";

export const prerender = true;

export const GET: APIRoute = async () => {
  const pngBuffer = await generateOgImage({
    title: config.title,
    description: config.description,
    badge: "vx3 CLI v0.1",
  });

  return new Response(pngBuffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
