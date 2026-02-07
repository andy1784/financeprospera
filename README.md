# Prospera: Financial Mastery

Prospera is a comprehensive financial dashboard designed to help you master your personal finances. Track your income, expenses, investments, bills, and net worth all in one beautiful, intuitive interface.

## Features

-   **Dashboard Overview**: Get a bird's-eye view of your financial health with real-time summaries of your total income, expenses, and net worth.
-   **Budget Tracking**: Easily add transactions and categorize them to keep your spending in check.
-   **Bill Reminders**: Never miss a payment again. Schedule and track your upcoming bills.
-   **Investment Portfolio**: Monitor your investments and track your portfolio's performance over time.
-   **Financial Goals**: Set and track progress towards your financial goals (e.g., "New Car", "Emergency Fund").
-   **Reports & Analytics**: Visualize your financial data with interactive charts for monthly summaries, category breakdowns, and spending trends.
-   **Currency Converter**: Built-in tool to convert between major world currencies.
-   **Data Export**: Export your financial data in JSON, CSV, or PDF formats for external analysis or backup.
-   **AI Assistant**: Integration with Kimi AI for intelligent financial insights (requires API key).

## Tech Stack

-   **Frontend**: HTML5, CSS3, JavaScript (ES6+)
-   **Backend / Database**: Supabase (PostgreSQL)
-   **API**: Node.js & Express (for AI integration and custom endpoints)
-   **Libraries**: Chart.js (Data Visualization)

## Setup Instructions

1.  **Clone the Repository**
    ```bash
    git clone <repository-url>
    cd finance-dashboard
    ```

2.  **Configure Supabase**
    -   Create a project on [Supabase](https://supabase.com/).
    -   Copy your `SUPABASE_URL` and `SUPABASE_KEY`.
    -   Update `config.js` with your credentials:
        ```javascript
        const SUPABASE_URL = 'your-project-url';
        const SUPABASE_KEY = 'your-anon-key';
        ```

3.  **Run the Application**
    -   Since this is a client-side application using modules, you need to serve it via a local web server (opening `index.html` directly might cause CORS issues).
    -   **Using Python**:
        ```bash
        python3 -m http.server 8000
        ```
    -   **Using Node/VS Code**: Use the "Live Server" extension or `http-server`:
        ```bash
        npx http-server .
        ```
    -   Open your browser and navigate to `http://localhost:8000`.

4.  **Backend (Optional)**
    -   If you want to use the AI features, navigate to the `api` directory:
        ```bash
        cd api
        npm install
        ```
    -   Create a `.env` file with your keys (see `api/server.js` for required variables).
    -   Start the server:
        ```bash
        npm start
        ```

## License

This project is licensed under the MIT License.
