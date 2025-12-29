const TRANSPARENT_1X1_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+GqkAAAAASUVORK5CYII=";

function getTransparentPngBytes() {
  return Buffer.from(TRANSPARENT_1X1_PNG_BASE64, "base64");
}

export async function GET() {
  const body = getTransparentPngBytes();

  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "image/png",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
