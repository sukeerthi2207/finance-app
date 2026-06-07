/**
 * Twilio SMS delivery. Falls back to console log when credentials are not configured.
 */
export const sendSms = async ({ to, body }) => {
  if (!to || !body) {
    return { success: false, error: "Missing phone or message" };
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !from) {
    console.log(`[SMS demo] To: ${to} | ${body.slice(0, 120)}`);
    return { success: true, mode: "demo", sid: `demo-${Date.now()}` };
  }

  try {
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    const params = new URLSearchParams({ To: to, From: from, Body: body.slice(0, 1600) });
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: params
    });

    const payload = await response.json();
    if (!response.ok) {
      return { success: false, error: payload.message || "Twilio request failed" };
    }
    return { success: true, mode: "twilio", sid: payload.sid };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
