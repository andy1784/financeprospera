const express = require('express');
const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  // In a real app, you would verify the JWT token here
  try {
    req.user = { id: 1, username: 'demo_user' }; // Placeholder
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Get user's financial data
router.get('/dashboard-data', authenticateToken, (req, res) => {
  // In a real application, this would fetch from a database
  // For now, we'll return sample data or data from localStorage (frontend would sync)
  res.json({
    success: true,
    data: {
      transactions: [],
      investments: [],
      bills: [],
      goals: []
    },
    message: 'Dashboard data retrieved successfully'
  });
});

// Sync user's financial data
router.post('/sync-data', authenticateToken, (req, res) => {
  const { transactions, investments, bills, goals } = req.body;
  
  // In a real application, this would save to a database
  // For now, we'll just acknowledge receipt
  
  res.json({
    success: true,
    message: 'Financial data synced successfully'
  });
});

// Get financial insights
router.get('/insights', authenticateToken, async (req, res) => {
  // This endpoint would typically aggregate data and possibly call Kimi API for analysis
  // For now, return sample insights
  
  res.json({
    success: true,
    insights: {
      monthly_summary: {
        income: 5000,
        expenses: 3200,
        savings: 1800,
        savings_rate: 36
      },
      top_categories: [
        { category: 'Housing', amount: 1200 },
        { category: 'Food', amount: 600 },
        { category: 'Transportation', amount: 400 }
      ],
      investment_performance: {
        total_value: 25000,
        gain_loss: 1200,
        gain_percentage: 5.04
      }
    },
    message: 'Financial insights retrieved successfully'
  });
});

module.exports = router;