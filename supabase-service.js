class SupabaseService {
    constructor() {
        this.client = window.supabaseClient;
    }

    getClient() {
        if (!this.client) this.client = window.supabaseClient;
        return this.client;
    }

    async getTransactions() {
        const { data, error } = await this.getClient()
            .from('transactions')
            .select('*')
            .order('date', { ascending: false });
        if (error) throw error;
        return data;
    }

    async addTransaction(transaction) {
        // Remove ID as Supabase generates it
        const { id, ...payload } = transaction;
        const { data, error } = await this.getClient()
            .from('transactions')
            .insert([{ ...payload, user_id: (await this.getUserId()) }])
            .select();
        if (error) throw error;
        return data[0];
    }

    async deleteTransaction(id) {
        const { error } = await this.getClient()
            .from('transactions')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }

    async getInvestments() {
        const { data, error } = await this.getClient()
            .from('investments')
            .select('*');
        if (error) throw error;
        return data;
    }

    async addInvestment(investment) {
        const { id, ...payload } = investment;
        // snake_case mapping
        const dbPayload = {
            name: payload.name,
            type: payload.type,
            amount: payload.amount,
            current_value: payload.currentValue,
            date: payload.date,
            user_id: (await this.getUserId())
        };

        const { data, error } = await this.getClient()
            .from('investments')
            .insert([dbPayload])
            .select();
        if (error) throw error;
        return this.mapInvestmentFromDB(data[0]);
    }

    async deleteInvestment(id) {
        const { error } = await this.getClient()
            .from('investments')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }

    async getBills() {
        const { data, error } = await this.getClient()
            .from('bills')
            .select('*');
        if (error) throw error;
        return data.map(bill => ({
            ...bill,
            dueDate: bill.due_date // map back to camelCase
        }));
    }

    async addBill(bill) {
        const { id, ...payload } = bill;
        const dbPayload = {
            name: payload.name,
            amount: payload.amount,
            due_date: payload.dueDate,
            category: payload.category,
            paid: payload.paid,
            user_id: (await this.getUserId())
        };
        const { data, error } = await this.getClient()
            .from('bills')
            .insert([dbPayload])
            .select();
        if (error) throw error;
        return { ...data[0], dueDate: data[0].due_date };
    }

    async deleteBill(id) {
        const { error } = await this.getClient()
            .from('bills')
            .delete()
            .eq('id', id);
        if (error) throw error;
    }

    async getGoals() {
        const { data, error } = await this.getClient()
            .from('goals')
            .select('*');
        if (error) throw error;
        return data.map(goal => ({
            ...goal,
            targetAmount: goal.target_amount,
            savedAmount: goal.saved_amount,
            targetDate: goal.target_date,
            startDate: goal.start_date
        }));
    }

    async addGoal(goal) {
        const { id, ...payload } = goal;
        const dbPayload = {
            name: payload.name,
            target_amount: payload.targetAmount,
            saved_amount: payload.savedAmount,
            target_date: payload.targetDate,
            start_date: payload.startDate,
            user_id: (await this.getUserId())
        };
        const { data, error } = await this.getClient()
            .from('goals')
            .insert([dbPayload])
            .select();
        if (error) throw error;
        return {
            ...data[0],
            targetAmount: data[0].target_amount,
            savedAmount: data[0].saved_amount,
            targetDate: data[0].target_date,
            startDate: data[0].start_date
        };
    }

    async getUserId() {
        const { data: { user } } = await this.getClient().auth.getUser();
        if (!user) throw new Error('User not authenticated');
        return user.id;
    }

    // Helper to map DB snake_case to app camelCase
    mapInvestmentFromDB(inv) {
        return {
            id: inv.id,
            name: inv.name,
            type: inv.type,
            amount: inv.amount,
            currentValue: inv.current_value,
            date: inv.date
        };
    }
}

const supabaseService = new SupabaseService();
