"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { scheduleGoalReminder } from "../utils/notifications"

export interface Transaction {
    id: string
    type: "income" | "expense"
    amount: number
    category: string
    description: string
    date: string
    tags?: string[]
    account?: string
    recurring?: boolean
    recurringType?: "daily" | "weekly" | "monthly" | "yearly"
    location?: string
}

export interface Goal {
    id: string
    name: string
    targetAmount: number
    currentAmount: number
    deadline: string
    category: string
    priority: "low" | "medium" | "high"
    description?: string
}

export interface Category {
    id: string
    name: string
    type: "income" | "expense"
    color: string
    icon: string
    budget?: number
}

export interface Account {
    id: string
    name: string
    type: "checking" | "savings" | "credit" | "investment"
    balance: number
    color: string
}

export interface Budget {
    id: string
    category: string
    amount: number
    spent: number
    period: "monthly" | "weekly" | "yearly"
}

interface FinanceContextType {
    transactions: Transaction[]
    goals: Goal[]
    categories: Category[]
    accounts: Account[]
    budgets: Budget[]
    monthlyGoal: number
    settings: FinanceSettings
    addTransaction: (transaction: Omit<Transaction, "id">) => void
    deleteTransaction: (id: string) => void
    updateTransaction: (id: string, transaction: Partial<Transaction>) => void
    addGoal: (goal: Omit<Goal, "id">) => void
    updateGoal: (id: string, goal: Partial<Goal>) => void
    deleteGoal: (id: string) => void
    addCategory: (category: Omit<Category, "id">) => void
    updateCategory: (id: string, category: Partial<Category>) => void
    deleteCategory: (id: string) => void
    addAccount: (account: Omit<Account, "id">) => void
    updateAccount: (id: string, account: Partial<Account>) => void
    deleteAccount: (id: string) => void
    addBudget: (budget: Omit<Budget, "id">) => void
    updateBudget: (id: string, budget: Partial<Budget>) => void
    deleteBudget: (id: string) => void
    setMonthlyGoal: (amount: number) => void
    updateSettings: (settings: Partial<FinanceSettings>) => void
    totalIncome: number
    totalExpense: number
    balance: number
    getTransactionsByPeriod: (startDate: string, endDate: string) => Transaction[]
    getExpensesByCategory: () => { [key: string]: number }
    getIncomeByCategory: () => { [key: string]: number }
    getTransactionsByTag: (tag: string) => Transaction[]
    getAccountBalance: (accountId: string) => number
    exportData: () => Promise<string>
    importData: (data: string) => Promise<boolean>
    getFinancialInsights: () => FinancialInsights
}

interface FinanceSettings {
    currency: string
    dateFormat: string
    firstDayOfWeek: number
    notifications: boolean
    autoBackup: boolean
    biometricAuth: boolean
    darkMode: boolean
    language: string
}

interface FinancialInsights {
    topExpenseCategory: string
    averageDailyExpense: number
    monthlyTrend: "up" | "down" | "stable"
    savingsRate: number
    budgetHealth: "good" | "warning" | "danger"
    recommendations: string[]
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined)

export const useFinance = () => {
    const context = useContext(FinanceContext)
    if (!context) {
        throw new Error("useFinance must be used within a FinanceProvider")
    }
    return context
}

const defaultCategories: Category[] = [
    { id: "1", name: "Salário", type: "income", color: "#10B981", icon: "wallet" },
    { id: "2", name: "Freelance", type: "income", color: "#059669", icon: "briefcase" },
    { id: "3", name: "Investimentos", type: "income", color: "#047857", icon: "trending-up" },
    { id: "4", name: "Vendas", type: "income", color: "#065F46", icon: "storefront" },
    { id: "5", name: "Alimentação", type: "expense", color: "#EF4444", icon: "restaurant" },
    { id: "6", name: "Transporte", type: "expense", color: "#F97316", icon: "car" },
    { id: "7", name: "Moradia", type: "expense", color: "#8B5CF6", icon: "home" },
    { id: "8", name: "Saúde", type: "expense", color: "#EC4899", icon: "medical" },
    { id: "9", name: "Educação", type: "expense", color: "#3B82F6", icon: "school" },
    { id: "10", name: "Lazer", type: "expense", color: "#06B6D4", icon: "game-controller" },
    { id: "11", name: "Compras", type: "expense", color: "#84CC16", icon: "bag" },
    { id: "12", name: "Serviços", type: "expense", color: "#F59E0B", icon: "construct" },
]

const defaultAccounts: Account[] = [
    { id: "1", name: "Conta Corrente", type: "checking", balance: 0, color: "#8B5CF6" },
    { id: "2", name: "Poupança", type: "savings", balance: 0, color: "#10B981" },
]

const defaultSettings: FinanceSettings = {
    currency: "BRL",
    dateFormat: "DD/MM/YYYY",
    firstDayOfWeek: 0,
    notifications: true,
    autoBackup: false,
    biometricAuth: false,
    darkMode: true,
    language: "pt-BR",
}

interface FinanceProviderProps {
    children: ReactNode
}

export const FinanceProvider: React.FC<FinanceProviderProps> = ({ children }) => {
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [goals, setGoals] = useState<Goal[]>([])
    const [categories, setCategories] = useState<Category[]>(defaultCategories)
    const [accounts, setAccounts] = useState<Account[]>(defaultAccounts)
    const [budgets, setBudgets] = useState<Budget[]>([])
    const [monthlyGoal, setMonthlyGoalState] = useState<number>(0)
    const [settings, setSettings] = useState<FinanceSettings>(defaultSettings)

    useEffect(() => {
        loadData()
    }, [])

    useEffect(() => {
        saveData()
    }, [transactions, goals, categories, accounts, budgets, monthlyGoal, settings])

    const loadData = async () => {
        try {
            const [transactionsData, goalsData, categoriesData, accountsData, budgetsData, monthlyGoalData, settingsData] =
                await Promise.all([
                    AsyncStorage.getItem("finance_transactions"),
                    AsyncStorage.getItem("finance_goals"),
                    AsyncStorage.getItem("finance_categories"),
                    AsyncStorage.getItem("finance_accounts"),
                    AsyncStorage.getItem("finance_budgets"),
                    AsyncStorage.getItem("finance_monthly_goal"),
                    AsyncStorage.getItem("finance_settings"),
                ])

            if (transactionsData) setTransactions(JSON.parse(transactionsData))
            if (goalsData) setGoals(JSON.parse(goalsData))
            if (categoriesData) setCategories(JSON.parse(categoriesData))
            if (accountsData) setAccounts(JSON.parse(accountsData))
            if (budgetsData) setBudgets(JSON.parse(budgetsData))
            if (monthlyGoalData) setMonthlyGoalState(JSON.parse(monthlyGoalData))
            if (settingsData) setSettings({ ...defaultSettings, ...JSON.parse(settingsData) })
        } catch (error) {
            console.error("Error loading finance data:", error)
        }
    }

    const saveData = async () => {
        try {
            await Promise.all([
                AsyncStorage.setItem("finance_transactions", JSON.stringify(transactions)),
                AsyncStorage.setItem("finance_goals", JSON.stringify(goals)),
                AsyncStorage.setItem("finance_categories", JSON.stringify(categories)),
                AsyncStorage.setItem("finance_accounts", JSON.stringify(accounts)),
                AsyncStorage.setItem("finance_budgets", JSON.stringify(budgets)),
                AsyncStorage.setItem("finance_monthly_goal", JSON.stringify(monthlyGoal)),
                AsyncStorage.setItem("finance_settings", JSON.stringify(settings)),
            ])
        } catch (error) {
            console.error("Error saving finance data:", error)
        }
    }

    const addTransaction = (transaction: Omit<Transaction, "id">) => {
        const newTransaction: Transaction = {
            ...transaction,
            id: Date.now().toString(),
        }
        setTransactions((prev) => [newTransaction, ...prev])

        // Atualizar saldo da conta
        if (transaction.account) {
            updateAccountBalance(transaction.account, transaction.type, transaction.amount)
        }

        // Verificar se ultrapassou a meta mensal
        if (transaction.type === "expense" && monthlyGoal > 0) {
            const newTotalExpense = totalExpense + transaction.amount
            const progress = (newTotalExpense / monthlyGoal) * 100
            if (progress > 80) {
                scheduleGoalReminder("Meta Mensal", progress)
            }
        }
    }

    const updateAccountBalance = (accountId: string, type: "income" | "expense", amount: number) => {
        setAccounts((prev) =>
            prev.map((account) => {
                if (account.id === accountId) {
                    const balanceChange = type === "income" ? amount : -amount
                    return { ...account, balance: account.balance + balanceChange }
                }
                return account
            }),
        )
    }

    const deleteTransaction = (id: string) => {
        const transaction = transactions.find((t) => t.id === id)
        if (transaction && transaction.account) {
            // Reverter o saldo da conta
            const reverseType = transaction.type === "income" ? "expense" : "income"
            updateAccountBalance(transaction.account, reverseType, transaction.amount)
        }
        setTransactions((prev) => prev.filter((t) => t.id !== id))
    }

    const updateTransaction = (id: string, updatedTransaction: Partial<Transaction>) => {
        setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...updatedTransaction } : t)))
    }

    const addGoal = (goal: Omit<Goal, "id">) => {
        const newGoal: Goal = {
            ...goal,
            id: Date.now().toString(),
        }
        setGoals((prev) => [...prev, newGoal])
    }

    const updateGoal = (id: string, updatedGoal: Partial<Goal>) => {
        setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updatedGoal } : g)))
    }

    const deleteGoal = (id: string) => {
        setGoals((prev) => prev.filter((g) => g.id !== id))
    }

    const addCategory = (category: Omit<Category, "id">) => {
        const newCategory: Category = {
            ...category,
            id: Date.now().toString(),
        }
        setCategories((prev) => [...prev, newCategory])
    }

    const updateCategory = (id: string, updatedCategory: Partial<Category>) => {
        setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...updatedCategory } : c)))
    }

    const deleteCategory = (id: string) => {
        setCategories((prev) => prev.filter((c) => c.id !== id))
    }

    const addAccount = (account: Omit<Account, "id">) => {
        const newAccount: Account = {
            ...account,
            id: Date.now().toString(),
        }
        setAccounts((prev) => [...prev, newAccount])
    }

    const updateAccount = (id: string, updatedAccount: Partial<Account>) => {
        setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, ...updatedAccount } : a)))
    }

    const deleteAccount = (id: string) => {
        setAccounts((prev) => prev.filter((a) => a.id !== id))
    }

    const addBudget = (budget: Omit<Budget, "id">) => {
        const newBudget: Budget = {
            ...budget,
            id: Date.now().toString(),
        }
        setBudgets((prev) => [...prev, newBudget])
    }

    const updateBudget = (id: string, updatedBudget: Partial<Budget>) => {
        setBudgets((prev) => prev.map((b) => (b.id === id ? { ...b, ...updatedBudget } : b)))
    }

    const deleteBudget = (id: string) => {
        setBudgets((prev) => prev.filter((b) => b.id !== id))
    }

    const setMonthlyGoal = (amount: number) => {
        setMonthlyGoalState(amount)
    }

    const updateSettings = (newSettings: Partial<FinanceSettings>) => {
        setSettings((prev) => ({ ...prev, ...newSettings }))
    }

    const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)

    const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)

    const balance = totalIncome - totalExpense

    const getTransactionsByPeriod = (startDate: string, endDate: string) => {
        return transactions.filter((t) => t.date >= startDate && t.date <= endDate)
    }

    const getExpensesByCategory = () => {
        const expenses = transactions.filter((t) => t.type === "expense")
        return expenses.reduce(
            (acc, transaction) => {
                acc[transaction.category] = (acc[transaction.category] || 0) + transaction.amount
                return acc
            },
            {} as { [key: string]: number },
        )
    }

    const getIncomeByCategory = () => {
        const income = transactions.filter((t) => t.type === "income")
        return income.reduce(
            (acc, transaction) => {
                acc[transaction.category] = (acc[transaction.category] || 0) + transaction.amount
                return acc
            },
            {} as { [key: string]: number },
        )
    }

    const getTransactionsByTag = (tag: string) => {
        return transactions.filter((t) => t.tags?.includes(tag))
    }

    const getAccountBalance = (accountId: string) => {
        const account = accounts.find((a) => a.id === accountId)
        return account?.balance || 0
    }

    const exportData = async (): Promise<string> => {
        const data = {
            transactions,
            goals,
            categories,
            accounts,
            budgets,
            monthlyGoal,
            settings,
            exportDate: new Date().toISOString(),
            version: "1.0.0",
        }
        return JSON.stringify(data, null, 2)
    }

    const importData = async (data: string): Promise<boolean> => {
        try {
            const parsedData = JSON.parse(data)

            if (parsedData.transactions) setTransactions(parsedData.transactions)
            if (parsedData.goals) setGoals(parsedData.goals)
            if (parsedData.categories) setCategories(parsedData.categories)
            if (parsedData.accounts) setAccounts(parsedData.accounts)
            if (parsedData.budgets) setBudgets(parsedData.budgets)
            if (parsedData.monthlyGoal) setMonthlyGoalState(parsedData.monthlyGoal)
            if (parsedData.settings) setSettings({ ...defaultSettings, ...parsedData.settings })

            return true
        } catch (error) {
            console.error("Error importing data:", error)
            return false
        }
    }

    const getFinancialInsights = (): FinancialInsights => {
        const expensesByCategory = getExpensesByCategory()
        const topExpenseCategory = Object.entries(expensesByCategory).sort(([, a], [, b]) => b - a)[0]?.[0] || "Nenhuma"

        const last30Days = transactions.filter((t) => {
            const transactionDate = new Date(t.date)
            const thirtyDaysAgo = new Date()
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
            return transactionDate >= thirtyDaysAgo && t.type === "expense"
        })

        const averageDailyExpense = last30Days.reduce((sum, t) => sum + t.amount, 0) / 30

        const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0

        const budgetHealth = savingsRate > 20 ? "good" : savingsRate > 10 ? "warning" : "danger"

        const recommendations = [
            topExpenseCategory !== "Nenhuma"
                ? `Considere reduzir gastos em ${topExpenseCategory}`
                : "Comece registrando suas transações",
            savingsRate < 20 ? "Tente economizar pelo menos 20% da sua renda" : "Parabéns! Você está poupando bem",
            averageDailyExpense > 100
                ? "Seus gastos diários estão altos, revise seu orçamento"
                : "Seus gastos diários estão controlados",
        ]

        return {
            topExpenseCategory,
            averageDailyExpense,
            monthlyTrend: "stable", // Simplificado para este exemplo
            savingsRate,
            budgetHealth,
            recommendations,
        }
    }

    return (
        <FinanceContext.Provider
            value={{
                transactions,
                goals,
                categories,
                accounts,
                budgets,
                monthlyGoal,
                settings,
                addTransaction,
                deleteTransaction,
                updateTransaction,
                addGoal,
                updateGoal,
                deleteGoal,
                addCategory,
                updateCategory,
                deleteCategory,
                addAccount,
                updateAccount,
                deleteAccount,
                addBudget,
                updateBudget,
                deleteBudget,
                setMonthlyGoal,
                updateSettings,
                totalIncome,
                totalExpense,
                balance,
                getTransactionsByPeriod,
                getExpensesByCategory,
                getIncomeByCategory,
                getTransactionsByTag,
                getAccountBalance,
                exportData,
                importData,
                getFinancialInsights,
            }}
        >
            {children}
        </FinanceContext.Provider>
    )
}
