const nodemailer = require("nodemailer");

const brevoApiKey = process.env.BREVO_API_KEY;
const defaultSenderEmail =
  process.env.BREVO_SENDER_EMAIL ||
  process.env.EMAIL_USER ||
  process.env.SMTP_USER ||
  "sportsconnectteamindia@gmail.com";
const defaultSenderName = process.env.BREVO_SENDER_NAME || "SportsConnect";

function parseSender(fromValue) {
  if (!fromValue) {
    return { name: defaultSenderName, email: defaultSenderEmail };
  }
  const match = String(fromValue).match(/^(.*)<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].trim().replace(/^["']|["']$/g, "") || defaultSenderName,
      email: match[2].trim(),
    };
  }
  return { name: defaultSenderName, email: String(fromValue).trim() };
}

function normalizeRecipients(toValue) {
  const list = Array.isArray(toValue) ? toValue : String(toValue || "").split(",");
  return list
    .map((item) => item.trim())
    .filter(Boolean)
    .map((email) => ({ email }));
}

async function sendViaBrevo(mailOptions) {
  if (!brevoApiKey) {
    throw new Error("BREVO_API_KEY is not configured");
  }

  const payload = {
    sender: parseSender(mailOptions.from),
    to: normalizeRecipients(mailOptions.to),
    subject: mailOptions.subject,
    ...(mailOptions.html ? { htmlContent: mailOptions.html } : {}),
    ...(mailOptions.text ? { textContent: mailOptions.text } : {}),
  };

  if (mailOptions.replyTo) {
    payload.replyTo = parseSender(mailOptions.replyTo);
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": brevoApiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${errorText}`);
  }

  return await response.json();
}

if (brevoApiKey) {
  console.log("Mail transport configured using Brevo HTTPS API.");

  const brevoMailer = {
    verify(callback) {
      if (typeof callback === "function") {
        callback(null, true);
      }
      return Promise.resolve(true);
    },
    async sendMail(mailOptions, callback) {
      try {
        const result = await sendViaBrevo(mailOptions);
        if (typeof callback === "function") {
          callback(null, result);
        }
        return result;
      } catch (error) {
        console.error("Brevo email send error:", error.message);
        if (typeof callback === "function") {
          callback(error);
        }
        throw error;
      }
    },
  };

  module.exports = brevoMailer;
} else {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  transporter.verify((error) => {
    if (error) {
      console.error("Mail server configuration error:", error.message);
    } else {
      console.log("Mail server is ready to send notifications.");
    }
  });

  module.exports = transporter;
}