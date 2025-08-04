"use client"

import { JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal, useState } from "react"
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Dimensions, Platform, ColorValue } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { LinearGradient } from "expo-linear-gradient"
import { useTheme } from "../../src/contexts/ThemeContext"
import { useFinance } from "../../src/contexts/FinanceContext"
import { useAuth } from "../../src/contexts/AuthContext"
import { useNotification } from "../../src/contexts/NotificationContext"
import AddTransactionModal from "../../src/components/AddTransactionModal"
import InsightsCard from "../../src/components/InsightsCard"
import * as Haptics from "expo-haptics"

const { width } = Dimensions.get("window")

export default function DashboardScreen() {
    const { colors } = useTheme()
    const { balance, totalIncome, totalExpense, transactions, monthlyGoal, accounts, getFinancialInsights } = useFinance()
    const { user } = useAuth()
    const { hasPermission, showPermissionDialog } = useNotification()
    const [showBalance, setShowBalance] = useState(true)
    const [modalVisible, setModalVisible] = useState(false)

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(amount)
    }

    const recentTransactions = transactions.slice(0, 3)
    const goalProgress = monthlyGoal > 0 ? Math.min((totalExpense / monthlyGoal) * 100, 100) : 0
    const insights = getFinancialInsights()

    const handleToggleBalance = () => {
        setShowBalance(!showBalance)
        if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        }
    }

    const handleAddTransaction = () => {
        setModalVisible(true)
        if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        }
    }

    const handleNotificationRequest = () => {
        showPermissionDialog()
    }

    const getGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return "Bom dia"
        if (hour < 18) return "Boa tarde"
        return "Boa noite"
    }

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
        },
        gradientBackground: {
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 300,
        },
        header: {
            padding: 20,
            paddingTop: 60,
            zIndex: 1,
        },
        greeting: {
            fontSize: 28,
            fontWeight: "bold",
            color: "white",
            marginBottom: 5,
        },
        subtitle: {
            fontSize: 16,
            color: "rgba(255,255,255,0.8)",
        },
        notificationBanner: {
            backgroundColor: colors.warning + "20",
            margin: 20,
            padding: 16,
            borderRadius: 16,
            borderLeftWidth: 4,
            borderLeftColor: colors.warning,
            flexDirection: "row",
            alignItems: "center",
        },
        notificationText: {
            color: colors.warning,
            fontSize: 14,
            fontWeight: "500",
            flex: 1,
            marginLeft: 12,
        },
        notificationButton: {
            backgroundColor: colors.warning,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
        },
        notificationButtonText: {
            color: "white",
            fontSize: 12,
            fontWeight: "600",
        },
        balanceCard: {
            margin: 20,
            borderRadius: 24,
            overflow: "hidden",
            elevation: 8,
            shadowColor: "#8B5CF6",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        balanceGradient: {
            padding: 24,
        },
        balanceHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
        },
        balanceTitle: {
            color: "white",
            fontSize: 16,
            opacity: 0.9,
            fontWeight: "600",
        },
        balanceAmount: {
            color: "white",
            fontSize: 36,
            fontWeight: "bold",
            marginBottom: 20,
            textShadowColor: "rgba(0,0,0,0.3)",
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
        },
        summaryRow: {
            flexDirection: "row",
            justifyContent: "space-between",
        },
        summaryItem: {
            flex: 1,
            alignItems: "center",
        },
        summaryLabel: {
            color: "white",
            fontSize: 14,
            opacity: 0.8,
            marginBottom: 4,
        },
        summaryAmount: {
            color: "white",
            fontSize: 18,
            fontWeight: "700",
        },
        accountsContainer: {
            paddingHorizontal: 20,
            marginBottom: 20,
        },
        accountsTitle: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 16,
        },
        accountsScroll: {
            flexDirection: "row",
        },
        accountCard: {
            width: 160,
            marginRight: 12,
            borderRadius: 16,
            overflow: "hidden",
            elevation: 4,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        accountCardContent: {
            padding: 16,
        },
        accountName: {
            color: "white",
            fontSize: 14,
            fontWeight: "600",
            marginBottom: 8,
        },
        accountBalance: {
            color: "white",
            fontSize: 18,
            fontWeight: "bold",
        },
        accountType: {
            color: "rgba(255,255,255,0.7)",
            fontSize: 12,
            marginTop: 4,
        },
        statsContainer: {
            flexDirection: "row",
            paddingHorizontal: 20,
            marginBottom: 20,
            gap: 12,
        },
        statCard: {
            flex: 1,
            borderRadius: 16,
            overflow: "hidden",
            elevation: 4,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        statCardContent: {
            padding: 16,
            alignItems: "center",
        },
        statIcon: {
            marginBottom: 8,
        },
        statValue: {
            fontSize: 20,
            fontWeight: "bold",
            color: "white",
            marginBottom: 4,
        },
        statLabel: {
            fontSize: 12,
            color: "rgba(255,255,255,0.8)",
            textAlign: "center",
        },
        quickActionsContainer: {
            paddingHorizontal: 20,
            marginBottom: 20,
        },
        quickActionsTitle: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 16,
        },
        quickActionsGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
        },
        quickActionButton: {
            width: (width - 56) / 2,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
        },
        quickActionIcon: {
            marginBottom: 8,
        },
        quickActionText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: "600",
        },
        sectionTitle: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
            paddingHorizontal: 20,
            marginBottom: 16,
        },
        transactionItem: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surface,
            marginHorizontal: 20,
            marginBottom: 12,
            padding: 16,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
        },
        transactionIcon: {
            width: 48,
            height: 48,
            borderRadius: 24,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
        },
        transactionDetails: {
            flex: 1,
        },
        transactionCategory: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
            marginBottom: 2,
        },
        transactionDescription: {
            fontSize: 14,
            color: colors.textSecondary,
            marginBottom: 2,
        },
        transactionDate: {
            fontSize: 12,
            color: colors.textSecondary,
        },
        transactionAmount: {
            fontSize: 16,
            fontWeight: "bold",
        },
        emptyState: {
            alignItems: "center",
            padding: 40,
        },
        emptyText: {
            color: colors.textSecondary,
            fontSize: 16,
            textAlign: "center",
            marginTop: 16,
        },
        viewAllButton: {
            alignItems: "center",
            padding: 16,
            marginHorizontal: 20,
            backgroundColor: colors.surface,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
        },
        viewAllText: {
            color: colors.primary,
            fontSize: 16,
            fontWeight: "600",
        },
        goalCard: {
            backgroundColor: colors.surface,
            margin: 20,
            marginTop: 0,
            padding: 20,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
        },
        goalHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
        },
        goalTitle: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
        },
        goalProgress: {
            height: 8,
            backgroundColor: colors.border,
            borderRadius: 4,
            marginBottom: 8,
            overflow: "hidden",
        },
        goalProgressFill: {
            height: "100%",
            borderRadius: 4,
        },
        goalText: {
            fontSize: 14,
            color: colors.textSecondary,
        },
    })

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={["#8B5CF6", "#7C3AED", "#6D28D9", "#5B21B6"]} style={styles.gradientBackground} />

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.greeting}>
                        {getGreeting()}, {user?.name}! 👋
                    </Text>
                    <Text style={styles.subtitle}>Bem-vindo ao seu painel financeiro</Text>
                </View>

                {/* Banner de Notificação */}
                {!hasPermission && (
                    <View style={styles.notificationBanner}>
                        <Ionicons name="notifications-outline" size={24} color={colors.warning} />
                        <Text style={styles.notificationText}>
                            Ative os lembretes para não esquecer de registrar suas transações
                        </Text>
                        <TouchableOpacity style={styles.notificationButton} onPress={handleNotificationRequest}>
                            <Text style={styles.notificationButtonText}>Ativar</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Card de Saldo Principal */}
                <View style={styles.balanceCard}>
                    <LinearGradient
                        colors={["#8B5CF6", "#7C3AED", "#6D28D9"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.balanceGradient}
                    >
                        <View style={styles.balanceHeader}>
                            <Text style={styles.balanceTitle}>Saldo Total</Text>
                            <TouchableOpacity onPress={handleToggleBalance}>
                                <Ionicons name={showBalance ? "eye" : "eye-off"} size={24} color="white" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.balanceAmount}>{showBalance ? formatCurrency(balance) : "••••••"}</Text>

                        <View style={styles.summaryRow}>
                            <View style={styles.summaryItem}>
                                <Text style={styles.summaryLabel}>Receitas</Text>
                                <Text style={styles.summaryAmount}>{showBalance ? formatCurrency(totalIncome) : "••••••"}</Text>
                            </View>
                            <View style={styles.summaryItem}>
                                <Text style={styles.summaryLabel}>Despesas</Text>
                                <Text style={styles.summaryAmount}>{showBalance ? formatCurrency(totalExpense) : "••••••"}</Text>
                            </View>
                        </View>
                    </LinearGradient>
                </View>

                {/* Contas */}
                {accounts.length > 0 && (
                    <View style={styles.accountsContainer}>
                        <Text style={styles.accountsTitle}>Suas Contas</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accountsScroll}>
                            {accounts.map((account: { id: Key | null | undefined; color: ColorValue; name: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; balance: number; type: string }) => (
                                <View key={account.id} style={styles.accountCard}>
                                    <LinearGradient
                                        colors={[
                                            typeof account.color === "string"
                                                ? account.color
                                                : "#8B5CF6",
                                            typeof account.color === "string"
                                                ? account.color + "CC"
                                                : "#8B5CF6CC"
                                        ]}
                                        style={styles.accountCardContent}
                                    >
                                        <Text style={styles.accountName}>{account.name}</Text>
                                        <Text style={styles.accountBalance}>
                                            {showBalance ? formatCurrency(account.balance) : "••••••"}
                                        </Text>
                                        <Text style={styles.accountType}>
                                            {account.type === "checking"
                                                ? "Conta Corrente"
                                                : account.type === "savings"
                                                    ? "Poupança"
                                                    : account.type === "credit"
                                                        ? "Cartão de Crédito"
                                                        : "Investimento"}
                                        </Text>
                                    </LinearGradient>
                                </View>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Cards de Estatísticas */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <LinearGradient colors={["#10B981", "#059669"]} style={styles.statCardContent}>
                            <Ionicons name="trending-up" size={24} color="white" style={styles.statIcon} />
                            <Text style={styles.statValue}>{transactions.filter((t) => t.type === "income").length}</Text>
                            <Text style={styles.statLabel}>Receitas{"\n"}Este Mês</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient colors={["#EF4444", "#DC2626"]} style={styles.statCardContent}>
                            <Ionicons name="trending-down" size={24} color="white" style={styles.statIcon} />
                            <Text style={styles.statValue}>{transactions.filter((t) => t.type === "expense").length}</Text>
                            <Text style={styles.statLabel}>Despesas{"\n"}Este Mês</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient colors={["#F59E0B", "#D97706"]} style={styles.statCardContent}>
                            <Ionicons name="receipt" size={24} color="white" style={styles.statIcon} />
                            <Text style={styles.statValue}>{transactions.length}</Text>
                            <Text style={styles.statLabel}>Total de{"\n"}Transações</Text>
                        </LinearGradient>
                    </View>
                </View>

                {/* Insights Financeiros */}
                <InsightsCard insights={insights} />

                {/* Meta Mensal */}
                {monthlyGoal > 0 && (
                    <View style={styles.goalCard}>
                        <View style={styles.goalHeader}>
                            <Text style={styles.goalTitle}>Meta Mensal de Gastos</Text>
                            <TouchableOpacity onPress={() => router.push("/(tabs)/goals")}>
                                <Ionicons name="settings-outline" size={20} color={colors.primary} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.goalProgress}>
                            <LinearGradient
                                colors={goalProgress > 80 ? ["#EF4444", "#DC2626"] : ["#10B981", "#059669"]}
                                style={[styles.goalProgressFill, { width: `${goalProgress}%` }]}
                            />
                        </View>
                        <Text style={styles.goalText}>
                            {formatCurrency(totalExpense)} de {formatCurrency(monthlyGoal)} ({goalProgress.toFixed(0)}%)
                        </Text>
                    </View>
                )}

                {/* Ações Rápidas */}
                <View style={styles.quickActionsContainer}>
                    <Text style={styles.quickActionsTitle}>Ações Rápidas</Text>
                    <View style={styles.quickActionsGrid}>
                        <TouchableOpacity style={styles.quickActionButton} onPress={handleAddTransaction}>
                            <Ionicons name="add-circle" size={32} color={colors.primary} style={styles.quickActionIcon} />
                            <Text style={styles.quickActionText}>Adicionar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.quickActionButton} onPress={() => router.push("/(tabs)/reports")}>
                            <Ionicons name="bar-chart" size={32} color={colors.primary} style={styles.quickActionIcon} />
                            <Text style={styles.quickActionText}>Relatórios</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.quickActionButton} onPress={() => router.push("/(tabs)/goals")}>
                            <Ionicons name="arrow-up" size={32} color={colors.primary} style={styles.quickActionIcon} />
                            <Text style={styles.quickActionText}>Metas</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.quickActionButton} onPress={() => router.push("/(tabs)/profile")}>
                            <Ionicons name="settings" size={32} color={colors.primary} style={styles.quickActionIcon} />
                            <Text style={styles.quickActionText}>Configurações</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Transações Recentes */}
                <Text style={styles.sectionTitle}>Transações Recentes</Text>

                {recentTransactions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="receipt-outline" size={64} color={colors.textSecondary} />
                        <Text style={styles.emptyText}>Nenhuma transação ainda.{"\n"}Adicione sua primeira transação!</Text>
                    </View>
                ) : (
                    <>
                        {recentTransactions.map((transaction) => (
                            <View key={transaction.id} style={styles.transactionItem}>
                                <LinearGradient
                                    colors={transaction.type === "income" ? ["#10B981", "#059669"] : ["#EF4444", "#DC2626"]}
                                    style={styles.transactionIcon}
                                >
                                    <Ionicons
                                        name={transaction.type === "income" ? "trending-up" : "trending-down"}
                                        size={24}
                                        color="white"
                                    />
                                </LinearGradient>
                                <View style={styles.transactionDetails}>
                                    <Text style={styles.transactionCategory}>{transaction.category}</Text>
                                    <Text style={styles.transactionDescription}>{transaction.description || "Sem descrição"}</Text>
                                    <Text style={styles.transactionDate}>{new Date(transaction.date).toLocaleDateString("pt-BR")}</Text>
                                </View>
                                <Text
                                    style={[
                                        styles.transactionAmount,
                                        {
                                            color: transaction.type === "income" ? colors.success : colors.danger,
                                        },
                                    ]}
                                >
                                    {transaction.type === "income" ? "+" : "-"}
                                    {formatCurrency(transaction.amount)}
                                </Text>
                            </View>
                        ))}
                        <TouchableOpacity style={styles.viewAllButton} onPress={() => router.push("/(tabs)/transactions")}>
                            <Text style={styles.viewAllText}>Ver todas as transações</Text>
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>

            <AddTransactionModal visible={modalVisible} onClose={() => setModalVisible(false)} />
        </SafeAreaView>
    )
}
