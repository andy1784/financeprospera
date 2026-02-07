const express = require('express');
const router = express.Router();
const axios = require('axios');
const { RateLimiterMemory } = require('rate-limiter-flexible');

// Rate limiters
const kimiRateLimiter = new RateLimiterMemory({
  points: 10, // Number of API calls
  duration: 60, // Per 60 seconds
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  // In a real app, you would verify the JWT token here
  // For this example, we'll just decode it to get the user info
  try {
    // Simple verification - in production use proper JWT verification
    req.user = { id: 1, username: 'demo_user' }; // Placeholder
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Middleware to check rate limit for Kimi API
const kimiRateLimit = async (req, res, next) => {
  try {
    await kimiRateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    res.status(429).send('Too Many Requests to Kimi API');
  }
};

// Kimi Chat Endpoint
router.post('/kimi/chat', authenticateToken, kimiRateLimit, async (req, res) => {
  try {
    const { message, model = 'moonshot-v1-8k' } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Call Kimi API
    const kimiResponse = await axios.post('https://api.moonshot.cn/v1/chat/completions', {
      model: model,
      messages: [
        { 
          role: 'system', 
          content: 'You are an AI assistant specialized in financial advice and analysis. Provide helpful, accurate, and ethical financial guidance.' 
        },
        { 
          role: 'user', 
          content: message 
        }
      ],
      temperature: 0.3
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.KIMI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    });

    res.json({
      success: true,
      data: kimiResponse.data,
      message: 'Successfully processed with Kimi API'
    });
  } catch (error) {
    console.error('Kimi API Error:', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Error communicating with Kimi API',
      error: error.response?.data || error.message
    });
  }
});

// Endpoint to analyze financial data with Kimi
router.post('/kimi/analyze-finances', authenticateToken, kimiRateLimit, async (req, res) => {
  try {
    const { transactions, investments, goals } = req.body;

    // Prepare financial data for analysis
    const financialSummary = {
      totalTransactions: transactions?.length || 0,
      totalInvestments: investments?.length || 0,
      totalGoals: goals?.length || 0,
      summary: `Analyze the following financial data: ${transactions?.length || 0} transactions, ${investments?.length || 0} investments, ${goals?.length || 0} financial goals. Provide insights and recommendations.`
    };

    // Call Kimi API for financial analysis
    const analysisResponse = await axios.post('https://api.moonshot.cn/v1/chat/completions', {
      model: 'moonshot-v1-8k',
      messages: [
        { 
          role: 'system', 
          content: 'You are an AI assistant specialized in financial analysis. Analyze the provided financial data and provide insights, trends, and recommendations.' 
        },
        { 
          role: 'user', 
          content: financialSummary.summary
        }
      ],
      temperature: 0.3
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.KIMI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    res.json({
      success: true,
      analysis: analysisResponse.data.choices[0]?.message?.content || 'Analysis not available',
      message: 'Financial analysis completed successfully'
    });
  } catch (error) {
    console.error('Financial Analysis Error:', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Error analyzing financial data with Kimi API',
      error: error.response?.data || error.message
    });
  }
});

// Endpoint to get financial tips from Kimi
router.get('/kimi/financial-tips', authenticateToken, kimiRateLimit, async (req, res) => {
  try {
    const tipRequest = "Provide 3 concise financial tips for budgeting and saving money.";

    const tipsResponse = await axios.post('https://api.moonshot.cn/v1/chat/completions', {
      model: 'moonshot-v1-8k',
      messages: [
        { 
          role: 'system', 
          content: 'You are an AI assistant specialized in financial advice. Provide practical, ethical financial tips.' 
        },
        { 
          role: 'user', 
          content: tipRequest
        }
      ],
      temperature: 0.5
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.KIMI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    res.json({
      success: true,
      tips: tipsResponse.data.choices[0]?.message?.content || 'Tips not available',
      message: 'Financial tips retrieved successfully'
    });
  } catch (error) {
    console.error('Financial Tips Error:', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      success: false,
      message: 'Error retrieving financial tips from Kimi API',
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;