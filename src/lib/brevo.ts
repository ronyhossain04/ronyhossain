const BREVO_API_URL = "https://api.brevo.com/v3";

export async function brevoRequest(path: string, body: Record<string, unknown>) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    throw new Error("Brevo is not configured. Set BREVO_API_KEY.");
  }

  return fetch(`${BREVO_API_URL}${path}`, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
