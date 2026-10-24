require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sgMail = require("@sendgrid/mail");
const app = express();
const PORT = process.env.PORT || 3000;
// This checks for a basic email format before we try sending anything.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Allow the Vite app to call this API and read JSON request bodies.
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.post("/subscribe", async (req, res) => {
  try {
    const email = String((req.body && req.body.email) || "").trim().toLowerCase();

    if (!email) {
      return res.status(400).json({ message: "Please enter your email address." });
    }
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    // Send the welcome message once the address has passed both checks.
    const [response] = await sgMail.send({
      to: email,
      from: process.env.SENDER_EMAIL,
      subject: "Welcome to DEV@Deakin!",
      html: "<h2>Welcome to DEV@Deakin</h2><p>Thanks for subscribing!</p>",
    });
    console.log("SendGrid status:", response.statusCode);

    res.status(200).json({ message: "Subscribed! A welcome email is on its way." });
  } catch (error) {
    // Log the provider error for debugging, but keep the response message user-friendly.
    console.error("SendGrid error:", error.message);
    res.status(500).json({ message: "Could not send the welcome email. Please try again later." });
  }
});

// Start the API on the configured port, or use 3000 while developing locally.
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});