import express from 'express';
import Stripe from 'stripe';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import Company from '../models/Company.js';
import sendEmail from '../helpers/mailer.js';
import { defaultEmailFormat } from '../utils/defaultMailFormat.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Package definitions with IDs matching your frontend
const PACKAGES = {
  starter: {
    id: "starter",
    name: "Starter Package",
    price: 4500,
    description: "Small construction projects with basic requirements.",
    features: {
      "Unlimited Users": true,
      "Projects": "20",
      "Analytics Dashboard": true,
      "24/7 Support": true,
      "Job Posting per Month": "Unlimited",
      "Faster Customer Support": true,
    },
    amount: 450000
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise Package",
    price: 8000,
    description: "Large-scale projects needing comprehensive tools.",
    features: {
      "Unlimited Users": true,
      "Projects": "Unlimited",
      "Analytics Dashboard": true,
      "24/7 Support": true,
      "Job Posting per Month": "Unlimited",
      "Faster Customer Support": true,
    },
    amount: 800000
  }
};

router.use(authenticateToken);
router.use(authorizeRoles('company'));

router.post('/create-checkout-session', async (req, res) => {
  try {
    const { packageId } = req.body; // Changed from packageName to packageId
    
    if (!packageId) {
      return res.status(400).json({ error: 'Package ID is required' });
    }

    const packageDetails = PACKAGES[packageId];
    
    if (!packageDetails) {
      return res.status(400).json({ error: 'Invalid package ID' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'pkr',
            product_data: {
              name: packageDetails.name,
              description: packageDetails.description,
            },
            unit_amount: packageDetails.amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/pricing`,
      metadata: {
        packageId: packageId,
        packageName: packageDetails.name,
        price: packageDetails.price,
        userId: req.user.id // Using authenticated user ID
      }
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe error:', err);
    res.status(500).json({ 
      error: err.message || 'Failed to create checkout session' 
    });
  }
});

router.get('/verify-payment', async (req, res) => {
  try {
    const { session_id } = req.query;
    
    if (!session_id) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status === 'paid') {
      const company = await Company.findByIdAndUpdate(
        session.metadata.userId,
        { subscription: session.metadata.packageId },
        { new: true }
      );

      if (!company) {
        return res.status(404).json({ error: 'Company not found' });
      }

      // Send invoice email
      await sendInvoiceEmail(
        company.email,
        company.name,
        session.metadata.packageId,
        session.metadata.price,
        session.id,
        new Date(session.created * 1000).toLocaleDateString()
      );
    }

    res.json({
      status: session.status,
      payment_status: session.payment_status,
      customer_email: session.customer_details?.email,
      package: session.metadata?.packageId
    });
  } catch (err) {
    console.error('Payment verification error:', err);
    res.status(500).json({ 
      error: err.message || 'Failed to verify payment' 
    });
  }
});

async function sendInvoiceEmail(email, name, packageId, price, invoiceId, invoiceDate) {
  const packageDetails = PACKAGES[packageId];
  
  if (!packageDetails) {
    console.error('Package details not found for:', packageId);
    return;
  }

  const featuresList = Object.entries(packageDetails.features)
    .map(([feature, value]) => {
      const displayValue = typeof value === 'boolean' 
        ? (value ? '✓' : '✗') 
        : value;
      return `<tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${feature}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${displayValue}</td>
      </tr>`;
    }).join('');

  const emailContent = `
    <h2 style="color: #2d3748; margin-bottom: 20px;">Invoice for Your Subscription</h2>
    
    <div style="margin-bottom: 30px;">
      <h3 style="color: #4a5568; margin-bottom: 10px;">Order Details</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Invoice ID</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${invoiceId}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Date</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${invoiceDate}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Package</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${packageDetails.name}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">Amount</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${price} PKR</td>
        </tr>
      </table>
    </div>

    <div style="margin-bottom: 30px;">
      <h3 style="color: #4a5568; margin-bottom: 10px;">Package Features</h3>
      <table style="width: 100%; border-collapse: collapse;">
        ${featuresList}
      </table>
    </div>

    <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
      <h3 style="color: #4a5568; margin-bottom: 10px;">Thank you for your purchase!</h3>
      <p>Your subscription to ${packageDetails.name} is now active.</p>
    </div>

    <div style="text-align: center; margin-top: 30px;">
      <a href="${process.env.FRONTEND_URL}/dashboard/company/home" 
         style="background-color: #4299e1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">
        Go to Dashboard
      </a>
    </div>
  `;

  try {
    await sendEmail(
      email,
      `Invoice for ${packageDetails.name} Subscription`,
      `Dear ${name},\n\nThank you for subscribing to ${packageDetails.name} (${price} PKR).\n\nInvoice ID: ${invoiceId}\nDate: ${invoiceDate}\n\nVisit your dashboard: ${process.env.FRONTEND_URL}/dashboard`,
      {
        html: defaultEmailFormat(
          `Subscription Invoice - ${packageDetails.name}`,
          name,
          emailContent
        )
      }
    );
  } catch (error) {
    console.error('Error sending invoice email:', error);
  }
}

export default router;