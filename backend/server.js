require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const sgMail = require("@sendgrid/mail");

// Connect to Firebase.
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : require("./serviceAccountKey.json");

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();
const users = db.collection("users");
const posts = db.collection("posts");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

// Set up email sending if the API key is available
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}
// Allow requests from the frontend 
app.use(
  cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" })
);
app.use(express.json());
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Find a user using their email
async function findUserByEmail(email) {
  const snapshot = await users
    .where("email", "==", email)
    .limit(1)
    .get();

  return snapshot.empty ? null : snapshot.docs[0];
}
// Return only the user details needed by the frontend
function publicUser(id, data) {
  return {
    id,
    name: `${data.firstName} ${data.lastName}`,
    email: data.email,
    plan: data.plan || "free",
  };
}
// Check the JWT before allowing access to protected routes
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : "";
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Please log in to continue.",
    });
  }
}
// Read the JWT if there is one, but let visitors through without it
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : "";

  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    req.user = null;
  }
  next();
}
// Check the payment form for the demo
function validatePayment(body) {
  const cardName = String(body.cardName || "").trim();
  const cardNumber = String(body.cardNumber || "").replace(/[\s-]/g, "");
  const expiry = String(body.expiry || "").trim();
  const cvc = String(body.cvc || "").trim();
  if (cardName.length < 2) {
    return "Please enter the name on the card.";
  }

  // Only check the length and digits for this demo
  if (!/^\d{13,19}$/.test(cardNumber)) {
    return "Please enter a valid card number.";
  }

  // Make sure the expiry uses MM/YY format
  const match = expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);

  if (!match) {
    return "Please enter the expiry date as MM/YY.";
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const now = new Date();

  // Check that the card has not expired
  if (
    year < now.getFullYear() ||
    (year === now.getFullYear() && month < now.getMonth() + 1)
  ) {
    return "This card has expired.";
  }
  if (!/^\d{3,4}$/.test(cvc)) {
    return "Please enter a valid security code.";
  }
  return "";
}
// Create a new user account
app.post("/register", async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};

    const nameParts = String(name || "").trim().split(/\s+/);
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (nameParts.length < 1) {
      return res.status(400).json({
        message: "Please enter your first and last name.",
      });
    }
    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }
    if (
      typeof password !== "string" ||
      password.length < 6 ||
      password.length > 72
    ) {
      return res.status(400).json({
        message: "Your password must be between 6 and 72 characters.",
      });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Your passwords do not match.",
      });
    }
    // Stop users from registering with the same email
    if (await findUserByEmail(cleanEmail)) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }
    // Store a hashed password instead of the original
    const passwordHash = await bcrypt.hash(password, 10);

    await users.add({
      firstName: nameParts.shift(),
      lastName: nameParts.join(" "),
      email: cleanEmail,
      passwordHash,
      plan: "free",
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({
      message: "Account created successfully. Please log in.",
    });
  } catch (error) {
    console.error("Register error:", error.message);

    res.status(500).json({
      message: "Unable to create your account. Please try again later.",
    });
  }
});
// Log in and create a JWT token
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanEmail || typeof password !== "string" || password === "") {
      return res.status(400).json({
        message: "Please enter both your email and password.",
      });
    }
    const userDoc = await findUserByEmail(cleanEmail);
    // Compare the entered password with the stored hash
    const valid =
      userDoc &&
      (await bcrypt.compare(password, userDoc.data().passwordHash));

    if (!valid) {
      return res.status(401).json({
        message:
          "Your email or password is incorrect. Please try again or sign up for a free account.",
      });
    }
    const user = publicUser(userDoc.id, userDoc.data());
    // The token expires after two hours
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.status(200).json({
      message: "Login successful.",
      token,
      user,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      message: "There was a problem signing you in. Please try again later.",
    });
  }
});
// Get the current user's details
app.get("/me", requireAuth, async (req, res) => {
  try {
    const userDoc = await users.doc(req.user.id).get();

    if (!userDoc.exists) {
      return res.status(401).json({
        message: "Please log in to continue.",
      });
    }

    res.status(200).json({
      user: publicUser(userDoc.id, userDoc.data()),
    });
  } catch (error) {
    console.error("Me error:", error.message);

    res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
});
// Upgrade the logged-in user's plan
app.post("/upgrade", requireAuth, async (req, res) => {
  try {
    const problem = validatePayment(req.body || {});

    if (problem) {
      return res.status(400).json({ message: problem });
    }

    // Update only the account linked to this token
    const userRef = users.doc(req.user.id);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(401).json({
        message: "Please log in to continue.",
      });
    }

    if (userDoc.data().plan === "paid") {
      return res.status(409).json({
        message: "You are already on the Paid plan.",
      });
    }

    // This is a demo upgrade, not a real payment
    await userRef.update({
      plan: "paid",
      upgradedAt: new Date().toISOString(),
    });

    const updated = await userRef.get();

    res.status(200).json({
      message: "Payment successful. You are now on the Paid plan.",
      user: publicUser(updated.id, updated.data()),
    });
  } catch (error) {
    console.error("Upgrade error:", error.message);

    res.status(500).json({
      message: "Payment could not be processed. Please try again later.",
    });
  }
});

// Save a question or article
app.post("/posts", requireAuth, async (req, res) => {
  try {
    const {
      type,
      plan,
      title,
      description,
      abstract,
      articleText,
      tags,
    } = req.body || {};

    const cleanTitle = String(title || "").trim();

    const cleanTags = Array.isArray(tags)
      ? tags.map((tag) => String(tag).trim()).filter((tag) => tag !== "")
      : [];

    if (type !== "question" && type !== "article") {
      return res.status(400).json({
        message: "Please choose a post type.",
      });
    }

    if (plan !== "free" && plan !== "paid") {
      return res.status(400).json({
        message: "Please choose a post plan.",
      });
    }
    if (cleanTitle.length < 5) {
      return res.status(400).json({
        message: "Please enter a title (at least 5 characters).",
      });
    }
    // Link the post to the logged-in user
    const post = {
      type,
      plan,
      title: cleanTitle,
      tags: cleanTags,
      authorId: req.user.id,
      authorName: req.user.name,
      createdAt: new Date().toISOString(),
    };
    if (type === "question") {
      const cleanDescription = String(description || "").trim();

      if (cleanDescription.length < 10) {
        return res.status(400).json({
          message: "Please describe your problem (at least 10 characters).",
        });
      }
      post.description = cleanDescription;
    } else {
      const cleanAbstract = String(abstract || "").trim();
      const cleanText = String(articleText || "").trim();

      if (cleanAbstract.length < 10) {
        return res.status(400).json({
          message: "Please enter an abstract (at least 10 characters).",
        });
      }

      if (cleanText.length < 30) {
        return res.status(400).json({
          message: "Please enter your article text (at least 30 characters).",
        });
      }

      post.abstract = cleanAbstract;
      post.articleText = cleanText;
    }

    if (cleanTags.length === 0) {
      return res.status(400).json({
        message: "Please add at least 1 tag.",
      });
    }

    if (cleanTags.length > 3) {
      return res.status(400).json({
        message: "You can add up to 3 tags only.",
      });
    }

    await posts.add(post);

    res.status(201).json({
      message: "Your post has been sent!",
    });
  } catch (error) {
    console.error("Post error:", error.message);

    res.status(500).json({
      message: "Your post could not be saved. Please try again later.",
    });
  }
});
// Return full posts or locked previews based on the user's plan.
app.get("/posts", optionalAuth, async (req, res) => {
  try {
    let isPaid = false;

    // Check the plan saved in Firestore.
    if (req.user) {
      const userDoc = await users.doc(req.user.id).get();
      isPaid = userDoc.exists && userDoc.data().plan === "paid";
    }

    const snapshot = await posts.get();

    const list = snapshot.docs
      .map((doc) => {
        const { authorId, ...post } = doc.data();
        const plan = post.plan || "free";

        // Only send safe details for locked posts.
        if (plan === "paid" && !isPaid) {
          return {
            id: doc.id,
            type: post.type,
            plan,
            title: post.title,
            tags: post.tags || [],
            authorName: post.authorName,
            createdAt: post.createdAt,
            locked: true,
          };
        }
        return {
          id: doc.id,
          ...post,
          plan,
          locked: false,
        };
      })
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

    res.status(200).json({ posts: list });
  } catch (error) {
    console.error("Browse error:", error.message);

    res.status(500).json({
      message: "Posts could not be loaded. Please try again later.",
    });
  }
});
// Send a welcome email to the subscriber
app.post("/subscribe", async (req, res) => {
  try {
    const email = String((req.body && req.body.email) || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Please enter your email address.",
      });
    }
    if (!emailPattern.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }
    // Check the email settings before sending
    if (!process.env.SENDGRID_API_KEY || !process.env.SENDER_EMAIL) {
      return res.status(500).json({
        message: "Email service is not configured.",
      });
    }
    const [response] = await sgMail.send({
      to: email,
      from: process.env.SENDER_EMAIL,
      subject: "Welcome to DEV@Deakin!",
      html: "<h2>Welcome to DEV@Deakin</h2><p>Thanks for subscribing!</p>",
    });
    console.log("SendGrid status:", response.statusCode);
    res.status(200).json({
      message: "Subscribed! A welcome email is on its way.",
    });
  } catch (error) {
    console.error("SendGrid error:", error.message);

    res.status(500).json({
      message: "Could not send the welcome email. Please try again later.",
    });
  }
});
// Start the backend server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});