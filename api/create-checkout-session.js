require("dotenv").config({
  path: ".env.local"
});

const Stripe = require("stripe");

const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY
);

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { email } = req.body || {};

    if (!email) {
      return res.status(400).json({
        error: "Email is required"
      });
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      console.error(
        "STRIPE_SECRET_KEY is missing"
      );

      return res.status(500).json({
        error:
          "Stripe secret key is not configured"
      });
    }

    const origin =
      req.headers.origin ||
      "http://localhost:3000";

    const session =
      await stripe.checkout.sessions.create({
        mode: "payment",

        line_items: [
          {
            price:
              "price_1UZf4rGk0d03f87yToGCgULD",
            quantity: 1
          }
        ],

        customer_email: email,

        success_url:
          `${origin}/dashboard.html?payment=success`,

        cancel_url:
          `${origin}/dashboard.html?payment=cancelled`,

        metadata: {
          email: email
        }
      });

    return res.status(200).json({
      url: session.url
    });

  } catch (error) {
    console.error(
      "Stripe checkout error:",
      error
    );

    return res.status(500).json({
      error:
        error.message ||
        "Unable to create Stripe checkout session"
    });
  }
};