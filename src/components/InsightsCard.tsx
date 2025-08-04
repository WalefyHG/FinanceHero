"use client"

import type { ColorValue } from "react-native"
import { View, Text, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { useTheme } from "../contexts/ThemeContext"

interface FinancialInsights {
    topExpenseCategory: string
    averageDailyExpense: number
    monthlyTrend: "up" | "down" | "stable"
    savingsRate: number
    budgetHealth: "good" | "warning" | "danger"
    recommendations: string[]
}

interface InsightsCardProps {
    insights: FinancialInsights
}

export default function InsightsCard({ insights }: InsightsCardProps) {
    const { colors } = useTheme()

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(amount)
    }


    const getHealthColor = (): [ColorValue, ColorValue] => {
        switch (insights.budgetHealth) {
            case "good":
                return ["#10B981", "#059669"]
            case "warning":
                return ["#F59E0B", "#D97706"]
            case "danger":
                return ["#EF4444", "#DC2626"]
            default:
                return ["#6B7280", "#4B5563"]
        }
    }

    const getHealthIcon = () => {
        switch (insights.budgetHealth) {
            case "good":
                return "checkmark-circle"
            case "warning":
                return "warning"
            case "danger":
                return "alert-circle"
            default:
                return "information-circle"
        }
    }

    const styles = StyleSheet.create({
        container: {
            margin: 20,
            marginTop: 0,
            borderRadius: 16,
            overflow: "hidden",
            elevation: 4,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        content: {
            padding: 20,
        },
        header: {
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
        },
        title: {
            fontSize: 18,
            fontWeight: "bold",
            color: "white",
            marginLeft: 8,
        },
        insightRow: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
        },
        insightLabel: {
            color: "rgba(255,255,255,0.8)",
            fontSize: 14,
        },
        insightValue: {
            color: "white",
            fontSize: 16,
            fontWeight: "600",
        },
        recommendationsContainer: {
            marginTop: 16,
            paddingTop: 16,
            borderTopWidth: 1,
            borderTopColor: "rgba(255,255,255,0.2)",
        },
        recommendationItem: {
            flexDirection: "row",
            alignItems: "flex-start",
            marginBottom: 8,
        },
        recommendationText: {
            color: "rgba(255,255,255,0.9)",
            fontSize: 14,
            marginLeft: 8,
            flex: 1,
        },
        healthIndicator: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "rgba(255,255,255,0.1)",
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 12,
        },
        healthText: {
            color: "white",
            fontSize: 12,
            fontWeight: "600",
            marginLeft: 4,
        },
    })

    return (
        <View style={styles.container}>
            <LinearGradient colors={getHealthColor()} style={styles.content}>
                <View style={styles.header}>
                    <Ionicons name="analytics" size={24} color="white" />
                    <Text style={styles.title}>Insights Financeiros</Text>
                </View>

                <View style={styles.insightRow}>
                    <Text style={styles.insightLabel}>Categoria com mais gastos</Text>
                    <Text style={styles.insightValue}>{insights.topExpenseCategory}</Text>
                </View>

                <View style={styles.insightRow}>
                    <Text style={styles.insightLabel}>Gasto médio diário</Text>
                    <Text style={styles.insightValue}>{formatCurrency(insights.averageDailyExpense)}</Text>
                </View>

                <View style={styles.insightRow}>
                    <Text style={styles.insightLabel}>Taxa de poupança</Text>
                    <Text style={styles.insightValue}>{insights.savingsRate.toFixed(1)}%</Text>
                </View>

                <View style={styles.insightRow}>
                    <Text style={styles.insightLabel}>Saúde financeira</Text>
                    <View style={styles.healthIndicator}>
                        <Ionicons name={getHealthIcon()} size={16} color="white" />
                        <Text style={styles.healthText}>
                            {insights.budgetHealth === "good" ? "Boa" : insights.budgetHealth === "warning" ? "Atenção" : "Crítica"}
                        </Text>
                    </View>
                </View>

                <View style={styles.recommendationsContainer}>
                    {insights.recommendations.slice(0, 2).map((recommendation, index) => (
                        <View key={index} style={styles.recommendationItem}>
                            <Ionicons name="bulb" size={16} color="rgba(255,255,255,0.8)" />
                            <Text style={styles.recommendationText}>{recommendation}</Text>
                        </View>
                    ))}
                </View>
            </LinearGradient>
        </View>
    )
}
