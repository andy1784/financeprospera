// KimiIntegration.js - Kimi AI Integration Component for Finance Dashboard

class KimiIntegration {
  constructor() {
    this.apiClient = window.apiClient; // Assuming apiClient is available globally
    this.chatHistory = [];
    this.initializeElements();
    this.setupEventListeners();
  }

  initializeElements() {
    // Create Kimi integration UI elements if they don't exist
    this.createKimiUI();
  }

  createKimiUI() {
    // Check if Kimi container already exists
    if (document.getElementById('kimi-integration')) {
      return; // Already created
    }

    // Create the Kimi integration section
    const kimiSection = document.createElement('div');
    kimiSection.id = 'kimi-integration';
    kimiSection.className = 'kimi-integration';
    kimiSection.innerHTML = `
      <div class="kimi-container">
        <h3>Kimi AI Financial Assistant</h3>
        <div class="kimi-chat-container">
          <div id="kimi-messages" class="kimi-messages">
            <div class="kimi-message system-message">
              Hello! I'm your Kimi AI financial assistant. How can I help you with your finances today?
            </div>
          </div>
          <div class="kimi-input-area">
            <textarea id="kimi-input" placeholder="Ask about your finances, budget, investments, etc..."></textarea>
            <button id="kimi-send-btn">Send</button>
            <button id="kimi-analyze-btn">Analyze My Finances</button>
          </div>
        </div>
        <div class="kimi-actions">
          <button id="get-financial-tips">Get Financial Tips</button>
        </div>
      </div>
    `;

    // Add styles if not already present
    this.addKimiStyles();

    // Insert the Kimi section before the closing body tag or in a specific location
    const dashboardContainer = document.querySelector('.container') || document.body;
    dashboardContainer.appendChild(kimiSection);
  }

  addKimiStyles() {
    // Check if styles are already added
    if (document.getElementById('kimi-styles')) {
      return;
    }

    const style = document.createElement('style');
    style.id = 'kimi-styles';
    style.textContent = `
      .kimi-integration {
        background: white;
        border-radius: 10px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        margin: 20px 0;
        padding: 20px;
      }
      
      .kimi-container h3 {
        margin-bottom: 15px;
        color: #2c3e50;
      }
      
      .kimi-messages {
        height: 200px;
        overflow-y: auto;
        border: 1px solid #ddd;
        border-radius: 5px;
        padding: 10px;
        margin-bottom: 10px;
        background-color: #f9f9f9;
      }
      
      .kimi-message {
        margin-bottom: 10px;
        padding: 8px;
        border-radius: 5px;
      }
      
      .user-message {
        background-color: #3498db;
        color: white;
        text-align: right;
      }
      
      .system-message {
        background-color: #ecf0f1;
        color: #2c3e50;
      }
      
      .kimi-input-area {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      
      #kimi-input {
        width: 100%;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 5px;
        resize: vertical;
        min-height: 60px;
      }
      
      .kimi-input-area button {
        padding: 10px 15px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-weight: bold;
      }
      
      #kimi-send-btn {
        background-color: #3498db;
        color: white;
      }
      
      #kimi-analyze-btn {
        background-color: #2ecc71;
        color: white;
      }
      
      #get-financial-tips {
        background-color: #9b59b6;
        color: white;
        padding: 10px 15px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-weight: bold;
        width: 100%;
      }
      
      .kimi-actions {
        margin-top: 15px;
      }
    `;
    
    document.head.appendChild(style);
  }

  setupEventListeners() {
    // Send message button
    const sendButton = document.getElementById('kimi-send-btn');
    if (sendButton) {
      sendButton.addEventListener('click', () => this.handleSendMessage());
    }

    // Input textarea (allow Enter to send, Shift+Enter for new line)
    const inputArea = document.getElementById('kimi-input');
    if (inputArea) {
      inputArea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.handleSendMessage();
        }
      });
    }

    // Analyze finances button
    const analyzeButton = document.getElementById('kimi-analyze-btn');
    if (analyzeButton) {
      analyzeButton.addEventListener('click', () => this.analyzeFinances());
    }

    // Get financial tips button
    const tipsButton = document.getElementById('get-financial-tips');
    if (tipsButton) {
      tipsButton.addEventListener('click', () => this.getFinancialTips());
    }
  }

  async handleSendMessage() {
    const inputElement = document.getElementById('kimi-input');
    const message = inputElement.value.trim();

    if (!message) {
      return;
    }

    // Add user message to chat
    this.addMessageToChat(message, 'user');
    inputElement.value = '';

    try {
      // Call Kimi API
      const response = await this.apiClient.chatWithKimi(message);
      
      // Add Kimi's response to chat
      if (response.data && response.data.choices && response.data.choices[0]) {
        const kimiReply = response.data.choices[0].message.content;
        this.addMessageToChat(kimiReply, 'system');
      } else {
        this.addMessageToChat('Sorry, I could not process your request.', 'system');
      }
    } catch (error) {
      console.error('Error communicating with Kimi:', error);
      this.addMessageToChat('Sorry, there was an error communicating with Kimi. Please try again.', 'system');
    }
  }

  async analyzeFinances() {
    try {
      // Get current financial data from the dashboard
      // This assumes the FinanceDashboard class is available globally
      const dashboard = window.financeApp;
      if (!dashboard) {
        throw new Error('Finance dashboard not initialized');
      }

      // Add a message indicating analysis is starting
      this.addMessageToChat('Analyzing your finances...', 'system');

      // Call the API to analyze finances
      const response = await this.apiClient.analyzeFinances(
        dashboard.transactions,
        dashboard.investments,
        dashboard.goals
      );

      // Display the analysis
      this.addMessageToChat(response.analysis || 'Analysis completed.', 'system');
    } catch (error) {
      console.error('Error analyzing finances:', error);
      this.addMessageToChat('Sorry, there was an error analyzing your finances. Please try again.', 'system');
    }
  }

  async getFinancialTips() {
    try {
      this.addMessageToChat('Getting financial tips...', 'system');

      const response = await this.apiClient.getFinancialTips();
      
      this.addMessageToChat(response.tips || 'Here are some financial tips.', 'system');
    } catch (error) {
      console.error('Error getting financial tips:', error);
      this.addMessageToChat('Sorry, there was an error retrieving financial tips. Please try again.', 'system');
    }
  }

  addMessageToChat(message, sender) {
    const messagesContainer = document.getElementById('kimi-messages');
    if (!messagesContainer) return;

    const messageElement = document.createElement('div');
    messageElement.className = `kimi-message ${sender}-message`;
    messageElement.textContent = message;

    messagesContainer.appendChild(messageElement);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
}

// Initialize Kimi integration when the page loads
document.addEventListener('DOMContentLoaded', () => {
  // Wait a bit to ensure the main FinanceDashboard is loaded
  setTimeout(() => {
    if (window.financeApp) {
      window.kimiIntegration = new KimiIntegration();
    } else {
      // If financeApp isn't ready yet, try again after a delay
      setTimeout(() => {
        if (window.financeApp) {
          window.kimiIntegration = new KimiIntegration();
        }
      }, 1000);
    }
  }, 500);
});

// Export for use in other modules if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = KimiIntegration;
}