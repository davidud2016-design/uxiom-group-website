const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
function clean(value, max) {
  return String(value || "").trim().slice(0, max);
}
async function verifyTurnstile(token, ip, secret) {
  const body = new URLSearchParams({secret, response: token});
  if (ip) body.set("remoteip", ip);
  const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", body
  });
  const data = await result.json();
  return data.success === true;
}
async function getGraphToken(env) {
  const url = `https://login.microsoftonline.com/${encodeURIComponent(env.M365_TENANT_ID)}/oauth2/v2.0/token`;
  const body = new URLSearchParams({
    client_id: env.M365_CLIENT_ID,
    client_secret: env.M365_CLIENT_SECRET,
    scope: "https://graph.microsoft.com/.default",
    grant_type: "client_credentials"
  });
  const response = await fetch(url, {method: "POST", body});
  const data = await response.json();
  if (!response.ok || !data.access_token) throw new Error("Microsoft 365 authentication failed");
  return data.access_token;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/enquiry") return new Response("Not found", {status: 404});
    if (request.method === "OPTIONS") return new Response(null, {headers: corsHeaders});
    if (request.method !== "POST") return json({error: "Method not allowed"}, 405);

    let data;
    try { data = await request.json(); } catch { return json({error: "Invalid request"}, 400); }

    // Honeypot: silently accept bot submissions without sending email.
    if (clean(data.website, 200)) return json({ok: true});
    const name = clean(data.name, 100);
    const email = clean(data.email, 254);
    const company = clean(data.company, 120);
    const service = clean(data.service, 100);
    const message = clean(data.message, 5000);
    const consent = data.consent === "on" || data.consent === true;
    const token = clean(data["cf-turnstile-response"], 2048);

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !service || message.length < 15 || !consent) {
      return json({error: "Please complete all required fields correctly."}, 400);
    }
    if (!env.TURNSTILE_SECRET_KEY || !token) return json({error: "Spam protection is not configured. Please email us directly."}, 503);
    const ip = request.headers.get("CF-Connecting-IP");
    if (!(await verifyTurnstile(token, ip, env.TURNSTILE_SECRET_KEY))) {
      return json({error: "Security verification failed. Please try again."}, 403);
    }

    try {
      const accessToken = await getGraphToken(env);
      const mailbox = env.M365_SENDER_MAILBOX || "consulting@uxiomsecurity.com";
      const safe = (s) => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
      const html = `<h2>New Uxiom Group website enquiry</h2>
        <p><b>Name:</b> ${safe(name)}</p><p><b>Email:</b> ${safe(email)}</p>
        <p><b>Company:</b> ${safe(company || "Not provided")}</p><p><b>Service:</b> ${safe(service)}</p>
        <p><b>Message:</b><br>${safe(message).replace(/\n/g,"<br>")}</p>`;
      const graphResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(mailbox)}/sendMail`, {
        method: "POST",
        headers: {Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json"},
        body: JSON.stringify({
          message: {
            subject: `Website enquiry: ${service}`,
            body: {contentType: "HTML", content: html},
            toRecipients: [{emailAddress: {address: "consulting@uxiomsecurity.com"}}],
            replyTo: [{emailAddress: {address: email, name}}]
          },
          saveToSentItems: true
        })
      });
      if (!graphResponse.ok) throw new Error("Email delivery failed");
      return json({ok: true});
    } catch (error) {
      console.error("Enquiry delivery error:", error.message);
      return json({error: "We could not deliver your enquiry right now. Please email consulting@uxiomsecurity.com."}, 502);
    }
  }
};
