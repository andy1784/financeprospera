// Prospera Financial Dashboard Application
class FinanceDashboard {
    constructor() {
        this.transactions = [];
        this.investments = [];
        this.bills = [];
        this.goals = [];
        this.charts = {};
        // Do not call init() here immediately if it depends on Auth. 
        // We will call it when DOM is ready or Auth is ready.
        // But for now, let's keep init() but make it safe for empty data.
        this.init();
    }

    init() {
        this.setupEventListeners();
        // Initial render with empty data
        this.renderTransactions();
        this.updateSummaryCards();
        this.switchView('dashboard-view');
        this.updateInvestmentSummary();
        this.loadSecuritySettings();
    }

    async loadData() {
        try {
            console.log('Loading data from Supabase...');
            const [transactions, investments, bills, goals] = await Promise.all([
                supabaseService.getTransactions(),
                supabaseService.getInvestments(),
                supabaseService.getBills(),
                supabaseService.getGoals()
            ]);

            this.transactions = transactions || [];
            this.investments = investments || [];
            this.bills = bills || [];
            this.goals = goals || [];

            console.log('Data loaded:', {
                t: this.transactions.length,
                i: this.investments.length,
                b: this.bills.length,
                g: this.goals.length
            });

            this.renderTransactions();
            this.updateSummaryCards();
            this.createCharts(); // recreate charts with new data
            this.updateInvestmentSummary();
            this.renderBills();
            this.renderGoals();

        } catch (error) {
            console.error('Error loading data:', error);
            // Optionally show error to user
        }
    }

    setupEventListeners() {
        // Navigation buttons
        document.getElementById('dashboard-btn').addEventListener('click', () => this.switchView('dashboard-view'));
        document.getElementById('budget-btn').addEventListener('click', () => this.switchView('budget-view'));
        document.getElementById('bills-btn').addEventListener('click', () => this.switchView('bills-view'));
        document.getElementById('goals-btn').addEventListener('click', () => this.switchView('goals-view'));
        document.getElementById('reports-btn').addEventListener('click', () => this.switchView('reports-view'));

        // Form submission
        document.getElementById('transaction-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // Investment form submission
        const investmentForm = document.getElementById('investment-form');
        if (investmentForm) {
            investmentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addInvestment();
            });
        }

        // Bill reminder form submission
        const billForm = document.getElementById('bill-form');
        if (billForm) {
            billForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addBill();
            });
        }

        // Goal form submission
        const goalForm = document.getElementById('goal-form');
        if (goalForm) {
            goalForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addGoal();
            });
        }

        // Export buttons
        const exportButtons = document.querySelectorAll('.export-btn');
        exportButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const format = e.target.getAttribute('data-format');
                this.exportData(format);
            });
        });

        // Password strength indicator
        const passwordInput = document.getElementById('password-input');
        if (passwordInput) {
            passwordInput.addEventListener('input', this.checkPasswordStrength.bind(this));
        }

        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;

        // Set default investment date
        const investmentDate = document.getElementById('investment-date');
        if (investmentDate) {
            investmentDate.value = today;
        }

        // Set default bill date
        const billDate = document.getElementById('bill-date');
        if (billDate) {
            billDate.value = today;
        }
    }

    switchView(viewId) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Show selected view
        document.getElementById(viewId).classList.add('active');

        // Update active nav button
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        const activeBtn = Array.from(document.querySelectorAll('.nav-btn')).find(btn =>
            btn.textContent.toLowerCase().includes(viewId.replace('-view', ''))
        );
        if (activeBtn) activeBtn.classList.add('active');

        // Refresh reports if needed
        if (viewId === 'reports-view') {
            this.updateReports();
        }
    }

    async addTransaction() {
        const description = document.getElementById('description').value;
        const type = document.getElementById('type').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        const date = document.getElementById('date').value;

        if (!description || !amount || !date) {
            alert('Please fill in all required fields');
            return;
        }

        const transaction = {
            description,
            type,
            amount,
            category,
            date
        };

        try {
            const newTransaction = await supabaseService.addTransaction(transaction);
            this.transactions.push(newTransaction);
            // Re-sort
            this.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
            this.renderTransactions();
            this.updateSummaryCards();
            this.updateCharts();

            // Reset form
            document.getElementById('transaction-form').reset();
            document.getElementById('date').value = new Date().toISOString().split('T')[0];
        } catch (error) {
            console.error('Error adding transaction:', error);
            alert('Failed to add transaction.');
        }
    }

    async addInvestment() {
        const name = document.getElementById('investment-name').value;
        const type = document.getElementById('investment-type').value;
        const amount = parseFloat(document.getElementById('investment-amount').value);
        const date = document.getElementById('investment-date').value;
        const currentValue = parseFloat(document.getElementById('current-value').value) || amount;

        if (!name || !amount || !date) {
            alert('Please fill in all required fields');
            return;
        }

        const investment = {
            name,
            type,
            amount,
            date,
            currentValue
        };

        try {
            const newInvestment = await supabaseService.addInvestment(investment);
            this.investments.push(newInvestment);
            this.renderInvestments();
            this.updateInvestmentSummary();
            this.updateCharts();

            // Reset form
            document.getElementById('investment-form').reset();
            document.getElementById('investment-date').value = new Date().toISOString().split('T')[0];
        } catch (error) {
            console.error('Error adding investment:', error);
            alert('Failed to add investment.');
        }
    }

    async deleteInvestment(id) {
        if (!confirm('Are you sure you want to delete this investment?')) return;
        try {
            await supabaseService.deleteInvestment(id);
            this.investments = this.investments.filter(i => i.id !== id);
            this.renderInvestments();
            this.updateInvestmentSummary();
            this.updateCharts();
        } catch (error) {
            console.error('Error deleting investment:', error);
            alert('Failed to delete investment.');
        }
    }



    renderInvestments() {
        // This would populate an investments table/list if we had one
        // For now, we'll just update the summary cards
        this.updateInvestmentSummary();
    }

    updateInvestmentSummary() {
        const totals = this.calculateInvestmentTotals();

        document.getElementById('total-investments').textContent = `$${totals.totalInvested.toFixed(2)}`;
        document.getElementById('investment-gains').textContent = `$${totals.totalGains.toFixed(2)}`;
        document.getElementById('portfolio-value').textContent = `$${totals.currentValue.toFixed(2)}`;
    }

    calculateInvestmentTotals() {
        let totalInvested = 0;
        let currentValue = 0;

        this.investments.forEach(investment => {
            totalInvested += investment.amount;
            currentValue += investment.currentValue;
        });

        const totalGains = currentValue - totalInvested;

        return {
            totalInvested,
            currentValue,
            totalGains
        };
    }

    getInvestmentAllocationData() {
        const allocation = {};

        this.investments.forEach(investment => {
            if (!allocation[investment.type]) {
                allocation[investment.type] = 0;
            }
            allocation[investment.type] += investment.currentValue;
        });

        const labels = Object.keys(allocation);
        const values = Object.values(allocation);

        return { labels, values };
    }

    async deleteTransaction(id) {
        if (!confirm('Are you sure you want to delete this transaction?')) return;
        try {
            await supabaseService.deleteTransaction(id);
            this.transactions = this.transactions.filter(t => t.id !== id);
            this.renderTransactions();
            this.updateSummaryCards();
            this.updateCharts();
        } catch (error) {
            console.error('Error deleting transaction:', error);
            alert('Failed to delete transaction.');
        }
    }



    renderTransactions() {
        const tbody = document.getElementById('transactions-body');
        tbody.innerHTML = '';

        // Sort transactions by date (newest first)
        const sortedTransactions = [...this.transactions].sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );

        sortedTransactions.forEach(transaction => {
            const row = document.createElement('tr');
            row.className = transaction.type === 'income' ? 'income-row' : 'expense-row';

            // Sanitize data to prevent XSS
            const date = this.sanitizeHtml(transaction.date);
            const description = this.sanitizeHtml(transaction.description);
            const category = this.sanitizeHtml(this.formatCategory(transaction.category));
            const type = this.sanitizeHtml(transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1));
            const amount = this.sanitizeHtml(transaction.amount.toFixed(2));

            const cell1 = document.createElement('td');
            cell1.textContent = date;

            const cell2 = document.createElement('td');
            cell2.textContent = description;

            const cell3 = document.createElement('td');
            cell3.textContent = category;

            const cell4 = document.createElement('td');
            cell4.textContent = type;

            const cell5 = document.createElement('td');
            cell5.textContent = `$${amount}`;

            const cell6 = document.createElement('td');
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = 'Delete';
            deleteBtn.onclick = () => this.deleteTransaction(transaction.id);
            cell6.appendChild(deleteBtn);

            row.appendChild(cell1);
            row.appendChild(cell2);
            row.appendChild(cell3);
            row.appendChild(cell4);
            row.appendChild(cell5);
            row.appendChild(cell6);

            tbody.appendChild(row);
        });
    }

    updateSummaryCards() {
        const totals = this.calculateTotals();

        document.getElementById('total-income').textContent = `$${totals.totalIncome.toFixed(2)}`;
        document.getElementById('total-expenses').textContent = `$${totals.totalExpenses.toFixed(2)}`;
        document.getElementById('net-worth').textContent = `$${totals.netWorth.toFixed(2)}`;
        document.getElementById('budget-remaining').textContent = `$${totals.budgetRemaining.toFixed(2)}`;
    }

    calculateTotals() {
        let totalIncome = 0;
        let totalExpenses = 0;

        this.transactions.forEach(transaction => {
            if (transaction.type === 'income') {
                totalIncome += transaction.amount;
            } else {
                totalExpenses += transaction.amount;
            }
        });

        const netWorth = totalIncome - totalExpenses;
        const budgetRemaining = this.calculateMonthlyBudgetRemaining();

        return {
            totalIncome,
            totalExpenses,
            netWorth,
            budgetRemaining
        };
    }

    calculateMonthlyBudgetRemaining() {
        // For simplicity, we'll calculate remaining budget based on monthly expenses
        // In a real app, this would come from a budget allocation system
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        let monthlyIncome = 0;
        let monthlyExpenses = 0;

        this.transactions.forEach(transaction => {
            const transactionDate = new Date(transaction.date);
            if (transactionDate.getMonth() === currentMonth &&
                transactionDate.getFullYear() === currentYear) {

                if (transaction.type === 'income') {
                    monthlyIncome += transaction.amount;
                } else {
                    monthlyExpenses += transaction.amount;
                }
            }
        });

        return monthlyIncome - monthlyExpenses;
    }

    createCharts() {
        this.updateCharts();
    }

    updateCharts() {
        // Monthly chart
        if (this.charts.monthlyChart) {
            this.charts.monthlyChart.destroy();
        }

        const monthlyData = this.getMonthlyData();
        const monthlyCtx = document.getElementById('monthly-chart').getContext('2d');
        this.charts.monthlyChart = new Chart(monthlyCtx, {
            type: 'bar',
            data: {
                labels: monthlyData.labels,
                datasets: [
                    {
                        label: 'Income',
                        data: monthlyData.income,
                        backgroundColor: 'rgba(46, 204, 113, 0.7)',
                        borderColor: 'rgba(46, 204, 113, 1)',
                        borderWidth: 1
                    },
                    {
                        label: 'Expenses',
                        data: monthlyData.expenses,
                        backgroundColor: 'rgba(231, 76, 60, 0.7)',
                        borderColor: 'rgba(231, 76, 60, 1)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

        // Category chart
        if (this.charts.categoryChart) {
            this.charts.categoryChart.destroy();
        }

        const categoryData = this.getCategoryData();
        const categoryCtx = document.getElementById('category-chart').getContext('2d');
        this.charts.categoryChart = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: categoryData.labels,
                datasets: [{
                    data: categoryData.values,
                    backgroundColor: [
                        'rgba(52, 152, 219, 0.7)',
                        'rgba(155, 89, 182, 0.7)',
                        'rgba(52, 73, 94, 0.7)',
                        'rgba(230, 126, 34, 0.7)',
                        'rgba(231, 76, 60, 0.7)',
                        'rgba(46, 204, 113, 0.7)',
                        'rgba(241, 196, 15, 0.7)',
                        'rgba(236, 240, 241, 0.7)'
                    ],
                    borderColor: [
                        'rgba(52, 152, 219, 1)',
                        'rgba(155, 89, 182, 1)',
                        'rgba(52, 73, 94, 1)',
                        'rgba(230, 126, 34, 1)',
                        'rgba(231, 76, 60, 1)',
                        'rgba(46, 204, 113, 1)',
                        'rgba(241, 196, 15, 1)',
                        'rgba(236, 240, 241, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Investment chart
        if (this.charts.investmentChart) {
            this.charts.investmentChart.destroy();
        }

        const investmentData = this.getInvestmentAllocationData();
        if (investmentData.labels.length > 0) {
            const investmentCtx = document.getElementById('investment-chart').getContext('2d');
            this.charts.investmentChart = new Chart(investmentCtx, {
                type: 'doughnut',
                data: {
                    labels: investmentData.labels,
                    datasets: [{
                        data: investmentData.values,
                        backgroundColor: [
                            'rgba(52, 152, 219, 0.7)',
                            'rgba(155, 89, 182, 0.7)',
                            'rgba(52, 73, 94, 0.7)',
                            'rgba(230, 126, 34, 0.7)',
                            'rgba(231, 76, 60, 0.7)',
                            'rgba(46, 204, 113, 0.7)',
                            'rgba(241, 196, 15, 0.7)',
                            'rgba(236, 240, 241, 0.7)'
                        ],
                        borderColor: [
                            'rgba(52, 152, 219, 1)',
                            'rgba(155, 89, 182, 1)',
                            'rgba(52, 73, 94, 1)',
                            'rgba(230, 126, 34, 1)',
                            'rgba(231, 76, 60, 1)',
                            'rgba(46, 204, 113, 1)',
                            'rgba(241, 196, 15, 1)',
                            'rgba(236, 240, 241, 1)'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }

        // Net worth chart
        if (this.charts.netWorthChart) {
            this.charts.netWorthChart.destroy();
        }

        const netWorthData = this.getNetWorthData();
        const netWorthCtx = document.getElementById('net-worth-chart').getContext('2d');
        this.charts.netWorthChart = new Chart(netWorthCtx, {
            type: 'line',
            data: {
                labels: netWorthData.labels,
                datasets: [{
                    label: 'Net Worth',
                    data: netWorthData.values,
                    fill: false,
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1,
                    backgroundColor: 'rgba(75, 192, 192, 0.2)'
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });

        // Spending trend chart
        if (this.charts.spendingTrendChart) {
            this.charts.spendingTrendChart.destroy();
        }

        const spendingData = this.getSpendingTrendData();
        const spendingCtx = document.getElementById('spending-trend-chart').getContext('2d');
        this.charts.spendingTrendChart = new Chart(spendingCtx, {
            type: 'line',
            data: {
                labels: spendingData.labels,
                datasets: [
                    {
                        label: 'Income',
                        data: spendingData.income,
                        fill: false,
                        borderColor: 'rgb(46, 204, 113)',
                        tension: 0.1
                    },
                    {
                        label: 'Expenses',
                        data: spendingData.expenses,
                        fill: false,
                        borderColor: 'rgb(231, 76, 60)',
                        tension: 0.1
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    getMonthlyData() {
        // Group transactions by month
        const months = {};

        this.transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!months[monthKey]) {
                months[monthKey] = { income: 0, expenses: 0 };
            }

            if (transaction.type === 'income') {
                months[monthKey].income += transaction.amount;
            } else {
                months[monthKey].expenses += transaction.amount;
            }
        });

        const labels = Object.keys(months).sort();
        const income = labels.map(label => months[label].income);
        const expenses = labels.map(label => months[label].expenses);

        return { labels, income, expenses };
    }

    getCategoryData() {
        const categories = {};

        this.transactions.forEach(transaction => {
            if (transaction.type === 'expense') {
                if (!categories[transaction.category]) {
                    categories[transaction.category] = 0;
                }
                categories[transaction.category] += transaction.amount;
            }
        });

        const labels = Object.keys(categories);
        const values = Object.values(categories);

        return { labels, values };
    }

    updateReports() {
        // Update monthly summary
        const monthlyData = this.getMonthlyData();
        const latestMonth = monthlyData.labels[monthlyData.labels.length - 1];

        if (latestMonth) {
            const monthIndex = monthlyData.labels.indexOf(latestMonth);
            const income = monthlyData.income[monthIndex] || 0;
            const expenses = monthlyData.expenses[monthIndex] || 0;
            const net = income - expenses;

            document.getElementById('monthly-summary').innerHTML = `
                <p><strong>Month:</strong> ${latestMonth}</p>
                <p><strong>Income:</strong> $${income.toFixed(2)}</p>
                <p><strong>Expenses:</strong> $${expenses.toFixed(2)}</p>
                <p><strong>Net:</strong> $${net.toFixed(2)}</p>
            `;
        } else {
            document.getElementById('monthly-summary').innerHTML = '<p>No data available</p>';
        }

        // Update category breakdown
        const categoryData = this.getCategoryData();
        let categoryBreakdownHTML = '';

        if (categoryData.labels.length > 0) {
            categoryData.labels.forEach((label, index) => {
                const percentage = ((categoryData.values[index] /
                    categoryData.values.reduce((a, b) => a + b, 0)) * 100).toFixed(1);

                categoryBreakdownHTML += `
                    <p><strong>${this.formatCategory(label)}:</strong> 
                       $${categoryData.values[index].toFixed(2)} (${percentage}%)</p>
                `;
            });
        } else {
            categoryBreakdownHTML = '<p>No expense data available</p>';
        }

        document.getElementById('category-breakdown').innerHTML = categoryBreakdownHTML;
    }

    formatCategory(category) {
        const categoryNames = {
            'housing': 'Housing',
            'utilities': 'Utilities',
            'food': 'Food & Dining',
            'transportation': 'Transportation',
            'entertainment': 'Entertainment',
            'healthcare': 'Healthcare',
            'savings': 'Savings',
            'other': 'Other'
        };

        return categoryNames[category] || category;
    }

    async addBill() {
        const name = document.getElementById('bill-name').value;
        const amount = parseFloat(document.getElementById('bill-amount').value);
        const dueDate = document.getElementById('bill-date').value;
        const category = document.getElementById('bill-category').value;

        if (!name || !amount || !dueDate) {
            alert('Please fill in all required fields');
            return;
        }

        const bill = {
            name,
            amount,
            dueDate,
            category,
            paid: false
        };

        try {
            const newBill = await supabaseService.addBill(bill);
            this.bills.push(newBill);
            this.renderBills();

            // Reset form
            document.getElementById('bill-form').reset();
            document.getElementById('bill-date').value = new Date().toISOString().split('T')[0];
        } catch (error) {
            console.error('Error adding bill:', error);
            alert('Failed to add bill.');
        }
    }

    async deleteBill(id) {
        if (!confirm('Are you sure you want to delete this bill?')) return;
        try {
            await supabaseService.deleteBill(id);
            this.bills = this.bills.filter(b => b.id !== id);
            this.renderBills();
        } catch (error) {
            console.error('Error deleting bill:', error);
            alert('Failed to delete bill.');
        }
    }



    renderBills() {
        // Render bills in the appropriate section
        const billsContainer = document.getElementById('bills-list');
        if (billsContainer) {
            billsContainer.innerHTML = '';

            // Sort bills by due date
            const sortedBills = [...this.bills].sort((a, b) =>
                new Date(a.dueDate) - new Date(b.dueDate)
            );

            sortedBills.forEach(bill => {
                const billElement = document.createElement('div');
                const today = new Date();
                const dueDate = new Date(bill.dueDate);
                const daysDiff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

                let cssClass = 'reminder-item';
                if (daysDiff < 0) {
                    cssClass += ' reminder-overdue';
                } else if (daysDiff <= 7) {
                    cssClass += ' reminder-due-soon';
                }

                billElement.className = cssClass;

                // Sanitize data to prevent XSS
                const name = this.sanitizeHtml(bill.name);
                const amount = this.sanitizeHtml(bill.amount.toFixed(2));
                const dueDateStr = this.sanitizeHtml(bill.dueDate);
                let daysText = '';
                if (daysDiff > 0) {
                    daysText = this.sanitizeHtml(`${daysDiff} days left`);
                } else if (daysDiff === 0) {
                    daysText = this.sanitizeHtml('Due today');
                } else {
                    daysText = this.sanitizeHtml(`Overdue by ${Math.abs(daysDiff)} days`);
                }

                const div1 = document.createElement('div');
                const strong = document.createElement('strong');
                strong.textContent = name;
                div1.appendChild(strong);
                div1.appendChild(document.createTextNode(` - $${amount}`));

                const br = document.createElement('br');
                div1.appendChild(br);

                const small = document.createElement('small');
                small.textContent = `Due: ${dueDateStr} (${daysText})`;
                div1.appendChild(small);

                const div2 = document.createElement('div');
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.textContent = 'Delete';
                deleteBtn.onclick = () => this.deleteBill(bill.id);
                div2.appendChild(deleteBtn);

                billElement.appendChild(div1);
                billElement.appendChild(div2);

                billsContainer.appendChild(billElement);
            });
        }
    }

    async addGoal() {
        const name = document.getElementById('goal-name').value;
        const targetAmount = parseFloat(document.getElementById('goal-amount').value);
        const targetDate = document.getElementById('goal-date').value;
        const savedAmount = parseFloat(document.getElementById('saved-amount').value) || 0;

        if (!name || !targetAmount || !targetDate) {
            alert('Please fill in all required fields');
            return;
        }

        const goal = {
            name,
            targetAmount,
            targetDate,
            savedAmount,
            startDate: new Date().toISOString().split('T')[0]
        };

        try {
            const newGoal = await supabaseService.addGoal(goal);
            this.goals.push(newGoal);
            this.renderGoals();

            // Reset form
            document.getElementById('goal-form').reset();
        } catch (error) {
            console.error('Error adding goal:', error);
            alert('Failed to add goal.');
        }
    }

    async deleteGoal(id) {
        if (!confirm('Are you sure you want to delete this goal?')) return;
        try {
            await supabaseService.deleteGoal(id);
            this.goals = this.goals.filter(g => g.id !== id);
            this.renderGoals();
        } catch (error) {
            console.error('Error deleting goal:', error);
            alert('Failed to delete goal.');
        }
    }



    renderGoals() {
        const goalsContainer = document.getElementById('goals-list');
        if (goalsContainer) {
            goalsContainer.innerHTML = '';

            this.goals.forEach(goal => {
                const progressPercent = Math.min(100, (goal.savedAmount / goal.targetAmount) * 100);

                const goalElement = document.createElement('div');
                goalElement.className = 'goal-item';

                // Sanitize data to prevent XSS
                const name = this.sanitizeHtml(goal.name);
                const savedAmount = this.sanitizeHtml(goal.savedAmount.toFixed(2));
                const targetAmount = this.sanitizeHtml(goal.targetAmount.toFixed(2));
                const targetDate = this.sanitizeHtml(goal.targetDate);

                const div1 = document.createElement('div');
                const strong = document.createElement('strong');
                strong.textContent = name;
                div1.appendChild(strong);

                const divAmount = document.createElement('div');
                divAmount.textContent = `$${savedAmount} of $${targetAmount}`;
                div1.appendChild(divAmount);

                const progressDiv = document.createElement('div');
                progressDiv.className = 'goal-progress';

                const progressBar = document.createElement('div');
                progressBar.className = 'goal-progress-bar';
                progressBar.style.width = `${progressPercent}%`;
                progressDiv.appendChild(progressBar);

                const small = document.createElement('small');
                small.textContent = `Target date: ${targetDate}`;

                const actionDiv = document.createElement('div');
                actionDiv.style.marginTop = '10px';

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-btn';
                deleteBtn.textContent = 'Delete';
                deleteBtn.onclick = () => this.deleteGoal(goal.id);
                actionDiv.appendChild(deleteBtn);

                goalElement.appendChild(div1);
                goalElement.appendChild(progressDiv);
                goalElement.appendChild(small);
                goalElement.appendChild(actionDiv);

                goalsContainer.appendChild(goalElement);
            });
        }
    }

    convertCurrency() {
        const amount = parseFloat(document.getElementById('convert-amount').value);
        const fromCurrency = document.getElementById('from-currency').value;
        const toCurrency = document.getElementById('to-currency').value;

        if (!amount || !fromCurrency || !toCurrency) {
            alert('Please fill in all fields');
            return;
        }

        // Simplified conversion rates (in a real app, you'd fetch from an API)
        const rates = {
            'USD': 1,
            'EUR': 0.85,
            'GBP': 0.73,
            'JPY': 110,
            'CAD': 1.25,
            'AUD': 1.35,
            'CHF': 0.92,
            'CNY': 6.45
        };

        const convertedAmount = (amount * rates[toCurrency]) / rates[fromCurrency];

        document.getElementById('converted-result').textContent =
            `${amount} ${fromCurrency} = ${convertedAmount.toFixed(2)} ${toCurrency}`;
    }

    exportData(format) {
        let data;
        let filename;

        switch (format) {
            case 'json':
                data = JSON.stringify({
                    transactions: this.transactions,
                    investments: this.investments,
                    bills: this.bills,
                    goals: this.goals
                }, null, 2);
                filename = 'finance_data.json';
                break;
            case 'csv':
                data = this.generateCSV();
                filename = 'finance_data.csv';
                break;
            case 'pdf':
                // For PDF, we'd normally use a library like jsPDF
                alert('PDF export would be implemented with a library like jsPDF in a production environment');
                return;
        }

        // Create download link
        const blob = new Blob([data], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    generateCSV() {
        let csv = 'Type,Description,Amount,Date,Category\n';

        // Add transactions
        this.transactions.forEach(t => {
            csv += `"${t.type}","${t.description}",${t.amount},"${t.date}","${t.category}"\n`;
        });

        // Add investments
        this.investments.forEach(i => {
            csv += `"investment","${i.name}",${i.currentValue},"${i.date}","${i.type}"\n`;
        });

        return csv;
    }

    getNetWorthData() {
        // Calculate net worth over time by grouping transactions by month
        const monthlyData = {};

        // Combine transactions and investments for net worth calculation
        const allItems = [
            ...this.transactions.map(t => ({ ...t, type: t.type === 'income' ? 'asset' : 'liability', date: t.date })),
            ...this.investments.map(i => ({ amount: i.currentValue, type: 'asset', date: i.date }))
        ];

        allItems.forEach(item => {
            const date = new Date(item.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { assets: 0, liabilities: 0 };
            }

            if (item.type === 'asset') {
                monthlyData[monthKey].assets += item.amount;
            } else {
                monthlyData[monthKey].liabilities += item.amount;
            }
        });

        const labels = Object.keys(monthlyData).sort();
        const values = labels.map(label => monthlyData[label].assets - monthlyData[label].liabilities);

        return { labels, values };
    }

    getSpendingTrendData() {
        // Group transactions by month to show trends
        const monthlyData = {};

        this.transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { income: 0, expenses: 0 };
            }

            if (transaction.type === 'income') {
                monthlyData[monthKey].income += transaction.amount;
            } else {
                monthlyData[monthKey].expenses += transaction.amount;
            }
        });

        const labels = Object.keys(monthlyData).sort();
        const income = labels.map(label => monthlyData[label].income);
        const expenses = labels.map(label => monthlyData[label].expenses);

        return { labels, income, expenses };
    }

    checkPasswordStrength() {
        const password = document.getElementById('password-input').value;
        const strengthMeter = document.getElementById('strength-meter');

        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        let strengthText = '';
        let meterClass = '';

        if (strength < 2) {
            strengthText = 'Weak';
            meterClass = 'strength-weak';
        } else if (strength < 4) {
            strengthText = 'Medium';
            meterClass = 'strength-medium';
        } else {
            strengthText = 'Strong';
            meterClass = 'strength-strong';
        }

        strengthMeter.style.width = (strength * 20) + '%';
        strengthMeter.className = 'strength-meter ' + meterClass;

        document.getElementById('strength-text').textContent = strengthText;
    }

    changePassword() {
        const newPassword = document.getElementById('password-input').value;

        if (!newPassword) {
            alert('Please enter a new password');
            return;
        }

        // In a real application, you would hash the password and save it securely
        // For this demo, we'll just store it in localStorage
        // NOTE: This is for demonstration purposes only - base64 is not secure for passwords
        const hashedPassword = btoa(newPassword); // Base64 encoding (not secure in real applications)
        localStorage.setItem('hashedPassword', hashedPassword);

        alert('Password updated successfully!');

        // Clear the password field
        document.getElementById('password-input').value = '';
        document.getElementById('strength-text').textContent = 'Enter a password';
        document.getElementById('strength-meter').style.width = '0%';
        document.getElementById('strength-meter').className = 'strength-meter';
    }

    enableTwoFactorAuth() {
        localStorage.setItem('twoFactorEnabled', 'true');
        alert('Two-factor authentication enabled. A code will be sent to your registered device.');
    }

    saveSecuritySettings() {
        const twoFactorEnabled = document.getElementById('two-factor').checked;
        const notificationsEnabled = document.getElementById('activity-notify').checked;

        localStorage.setItem('twoFactorEnabled', twoFactorEnabled);
        localStorage.setItem('notificationsEnabled', notificationsEnabled);
    }

    sanitizeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    loadSecuritySettings() {
        // Load security settings from localStorage
        const twoFactorEnabled = localStorage.getItem('twoFactorEnabled') === 'true';
        const notificationsEnabled = localStorage.getItem('notificationsEnabled') === 'true';

        if (document.getElementById('two-factor')) {
            document.getElementById('two-factor').checked = twoFactorEnabled;
        }

        if (document.getElementById('activity-notify')) {
            document.getElementById('activity-notify').checked = notificationsEnabled;
        }

        // Add event listeners for security settings
        const twoFactorCheckbox = document.getElementById('two-factor');
        if (twoFactorCheckbox) {
            twoFactorCheckbox.addEventListener('change', this.saveSecuritySettings.bind(this));
        }

        const notifyCheckbox = document.getElementById('activity-notify');
        if (notifyCheckbox) {
            notifyCheckbox.addEventListener('change', this.saveSecuritySettings.bind(this));
        }
    }
}

// Initialize the application when the page loads
let financeApp;
document.addEventListener('DOMContentLoaded', () => {
    financeApp = new FinanceDashboard();
});

// Expose apiClient globally so KimiIntegration can use it
// Note: apiClient is loaded from the separate apiUtils.js script in HTML