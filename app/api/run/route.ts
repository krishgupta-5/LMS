export async function POST(req: Request) {
  // Extract versionIndex from the request body
  const { script, language, stdin, versionIndex } = await req.json();

  const response = await fetch(
    "https://api.jdoodle.com/v1/execute",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        clientId: process.env.JDOODLE_CLIENT_ID,
        clientSecret: process.env.JDOODLE_CLIENT_SECRET,
        script,
        language,
        // Pass the dynamic versionIndex, fallback to "0" just in case
        versionIndex: versionIndex || "0",
        stdin,
      }),
    }
  );

  return Response.json(await response.json());
}