"use client"

import { useState } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../src/contexts/ThemeContext"
import { useFinance, type Transaction } from "../../src/contexts/FinanceContext"
import * as Haptics from "expo-haptics"

export default function TransactionsScreen() {
    const { colors } = useTheme()
    const { transactions, deleteTransaction } = useFinance()
    const [filter, setFilter] = useState<"all" | "income" | "expense">("all")

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(amount)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("pt-BR")
    }

    const filteredTransactions = transactions.filter((transaction) => {
        if (filter === "all") return true
        return transaction.type === filter
    })

    const handleDeleteTransaction = (id: string, description: string) => {
        Alert.alert("Excluir Transação", `Tem certeza que deseja excluir "${description}"?`, [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Excluir",
                style: "destructive",
                onPress: () => {
                    deleteTransaction(id)
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                },
            },
        ])
    }

    const handleFilterPress = (newFilter: "all" | "income" | "expense") => {
        setFilter(newFilter)
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }

    const renderTransaction = ({ item }: { item: Transaction }) => (
        <View style={styles.transactionItem}>
            <View
                style={[
                    styles.transactionIcon,
                    {
                        backgroundColor: item.type === "income" ? colors.success + "20" : colors.danger + "20",
                    },
                ]}
            >
                <Ionicons
                    name={item.type === "income" ? "trending-up" : "trending-down"}
                    size={20}
                    color={item.type === "income" ? colors.success : colors.danger}
                />
            </View>
            <View style={styles.transactionDetails}>
                <Text style={styles.transactionCategory}>{item.category}</Text>
                <Text style={styles.transactionDescription}>{item.description || "Sem descrição"}</Text>
                <Text style={styles.transactionDate}>{formatDate(item.date)}</Text>
            </View>
            <View style={styles.transactionRight}>
                <Text
                    style={[
                        styles.transactionAmount,
                        {
                            color: item.type === "income" ? colors.success : colors.danger,
                        },
                    ]}
                >
                    {item.type === "income" ? "+" : "-"}
                    {formatCurrency(item.amount)}
                </Text>
                <TouchableOpacity
                    onPress={() => handleDeleteTransaction(item.id, item.description || item.category)}
                    style={styles.deleteButton}
                >
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                </TouchableOpacity>
            </View>
        </View>
    )

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
        },
        header: {
            padding: 20,
            paddingTop: 60,
        },
        title: {
            fontSize: 28,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 20,
        },
        filterContainer: {
            flexDirection: "row",
            paddingHorizontal: 20,
            marginBottom: 20,
        },
        filterButton: {
            flex: 1,
            padding: 12,
            borderRadius: 8,
            alignItems: "center",
            marginHorizontal: 4,
            borderWidth: 1,
            borderColor: colors.border,
        },
        filterButtonActive: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        filterText: {
            color: colors.text,
            fontWeight: "600",
        },
        filterTextActive: {
            color: "white",
        },
        transactionItem: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surface,
            marginHorizontal: 20,
            marginBottom: 12,
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
        },
        transactionIcon: {
            width: 40,
            height: 40,
            borderRadius: 20,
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
        transactionRight: {
            alignItems: "flex-end",
        },
        transactionAmount: {
            fontSize: 16,
            fontWeight: "bold",
            marginBottom: 4,
        },
        deleteButton: {
            padding: 4,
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
    })

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Transações</Text>
            </View>

            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[styles.filterButton, filter === "all" && styles.filterButtonActive]}
                    onPress={() => handleFilterPress("all")}
                >
                    <Text style={[styles.filterText, filter === "all" && styles.filterTextActive]}>Todas</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === "income" && styles.filterButtonActive]}
                    onPress={() => handleFilterPress("income")}
                >
                    <Text style={[styles.filterText, filter === "income" && styles.filterTextActive]}>Receitas</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterButton, filter === "expense" && styles.filterButtonActive]}
                    onPress={() => handleFilterPress("expense")}
                >
                    <Text style={[styles.filterText, filter === "expense" && styles.filterTextActive]}>Despesas</Text>
                </TouchableOpacity>
            </View>

            {filteredTransactions.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="receipt-outline" size={64} color={colors.textSecondary} />
                    <Text style={styles.emptyText}>
                        Nenhuma transação encontrada.{"\n"}
                        {filter === "all"
                            ? "Adicione sua primeira transação!"
                            : `Nenhuma ${filter === "income" ? "receita" : "despesa"} encontrada.`}
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filteredTransactions}
                    renderItem={renderTransaction}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    )
}
