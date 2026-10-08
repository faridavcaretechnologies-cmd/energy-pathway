// Vercel serverless function: forwards POST /api/dashboard/calculate to the backend.
// Needed on the live site because src/setupProxy.js only runs with `npm start`.
// Runs on the server, so there is no CORS / "Origin not allowed" and no http-vs-https blocking.
const BACKEND_URL = process.env.BACKEND_URL || "http://82.112.234.108:3005/api/dashboard/calculate";

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Use POST" });
    return;
  }
  try {
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: typeof req.body === "string" ? req.body : JSON.stringify(req.body || {})
    });
    const text = await response.text();
    res.status(response.status);
    res.setHeader("Content-Type", "application/json");
    res.send(text);
  } catch (error) {
    res.status(502).json({ error: `Backend unreachable: ${error.message}` });
  }
};