"use client"

import { useState } from "react"
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Dimensions, TouchableOpacity, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { PieChart, BarChart } from "react-native-chart-kit"
import { LinearGradient } from "expo-linear-gradient"
import * as FileSystem from "expo-file-system"
import * as Sharing from "expo-sharing"
import { useTheme } from "../../src/contexts/ThemeContext"
import { useFinance } from "../../src/contexts/FinanceContext"

const screenWidth = Dimensions.get("window").width

export default function ReportsScreen() {
    const { colors } = useTheme()
    const { transactions, totalIncome, totalExpense, balance, getExpensesByCategory } = useFinance()
    const [selectedPeriod, setSelectedPeriod] = useState<"week" | "month" | "year">("month")

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(amount)
    }

    // Gerar dados para PDF
    const generatePDFData = () => {
        const reportData = {
            title: "Relatório Financeiro",
            period: selectedPeriod === "week" ? "Semanal" : selectedPeriod === "month" ? "Mensal" : "Anual",
            date: new Date().toLocaleDateString("pt-BR"),
            summary: {
                totalIncome,
                totalExpense,
                balance,
            },
            transactions: transactions.slice(0, 20), // Últimas 20 transações
            expensesByCategory: getExpensesByCategory(),
        }
        return reportData
    }

    // Gerar dados para Excel
    const generateExcelData = () => {
        let csvContent = "data:text/csv;charset=utf-8,"
        csvContent += "Data,Tipo,Categoria,Descrição,Valor\n"

        transactions.forEach((transaction) => {
            const row = [
                transaction.date,
                transaction.type === "income" ? "Receita" : "Despesa",
                transaction.category,
                transaction.description || "",
                transaction.amount.toString().replace(".", ","),
            ].join(",")
            csvContent += row + "\n"
        })

        return csvContent
    }

    const exportToPDF = async () => {
        try {
            const reportData = generatePDFData()

            // Criar conteúdo HTML para o PDF
            const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Relatório Financeiro</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .summary { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
            .transaction { border-bottom: 1px solid #eee; padding: 10px 0; }
            .income { color: #10B981; }
            .expense { color: #EF4444; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${reportData.title}</h1>
            <p>Período: ${reportData.period} - ${reportData.date}</p>
          </div>
          
          <div class="summary">
            <h2>Resumo Financeiro</h2>
            <p><strong>Total de Receitas:</strong> ${formatCurrency(reportData.summary.totalIncome)}</p>
            <p><strong>Total de Despesas:</strong> ${formatCurrency(reportData.summary.totalExpense)}</p>
            <p><strong>Saldo:</strong> ${formatCurrency(reportData.summary.balance)}</p>
          </div>
          
          <h2>Últimas Transações</h2>
          ${reportData.transactions
                    .map(
                        (t) => `
            <div class="transaction">
              <strong>${t.category}</strong> - 
              <span class="${t.type}">${formatCurrency(t.amount)}</span>
              <br><small>${new Date(t.date).toLocaleDateString("pt-BR")} - ${t.description || "Sem descrição"}</small>
            </div>
          `,
                    )
                    .join("")}
        </body>
        </html>
      `

            const fileUri = FileSystem.documentDirectory + "relatorio-financeiro.html"
            await FileSystem.writeAsStringAsync(fileUri, htmlContent)

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(fileUri, {
                    mimeType: "text/html",
                    dialogTitle: "Compartilhar Relatório PDF",
                })
            }

            Alert.alert("Sucesso", "Relatório PDF gerado e compartilhado!")
        } catch (error) {
            Alert.alert("Erro", "Não foi possível gerar o relatório PDF")
            console.error(error)
        }
    }

    const exportToExcel = async () => {
        try {
            const csvData = generateExcelData()
            const fileUri = FileSystem.documentDirectory + "transacoes-financeiras.csv"

            // Remover o prefixo data:text/csv;charset=utf-8,
            const csvContent = csvData.replace("data:text/csv;charset=utf-8,", "")

            await FileSystem.writeAsStringAsync(fileUri, csvContent)

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(fileUri, {
                    mimeType: "text/csv",
                    dialogTitle: "Compartilhar Planilha Excel",
                })
            }

            Alert.alert("Sucesso", "Planilha Excel gerada e compartilhada!")
        } catch (error) {
            Alert.alert("Erro", "Não foi possível gerar a planilha Excel")
            console.error(error)
        }
    }

    // Dados para gráfico de pizza (despesas por categoria)
    const expensesByCategory = getExpensesByCategory()
    const pieData = Object.entries(expensesByCategory).map(([category, amount], index) => ({
        name: category,
        amount: amount,
        color: ["#EF4444", "#F97316", "#8B5CF6", "#EC4899", "#3B82F6", "#06B6D4", "#10B981", "#F59E0B"][index % 8],
        legendFontColor: colors.text,
        legendFontSize: 12,
    }))

    // Dados para gráfico de barras (últimos 7 dias)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date()
        date.setDate(date.getDate() - i)
        return date.toISOString().split("T")[0]
    }).reverse()

    const dailyExpenses = last7Days.map((date) => {
        const dayExpenses = transactions
            .filter((t) => t.type === "expense" && t.date === date)
            .reduce((sum, t) => sum + t.amount, 0)
        return dayExpenses
    })

    const barData = {
        labels: last7Days.map((date) => {
            const day = new Date(date).getDate()
            return day.toString()
        }),
        datasets: [
            {
                data: dailyExpenses.length > 0 ? dailyExpenses : [0],
                color: (opacity = 1) => colors.primary,
            },
        ],
    }

    const chartConfig = {
        backgroundColor: colors.surface,
        backgroundGradientFrom: colors.surface,
        backgroundGradientTo: colors.surface,
        decimalPlaces: 0,
        color: (opacity = 1) => colors.text,
        labelColor: (opacity = 1) => colors.text,
        style: {
            borderRadius: 16,
        },
        propsForLabels: {
            fontSize: 12,
        },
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
            height: 220,
        },
        header: {
            padding: 20,
            paddingTop: 60,
            zIndex: 1,
        },
        title: {
            fontSize: 28,
            fontWeight: "bold",
            color: "white",
            marginBottom: 8,
        },
        subtitle: {
            fontSize: 16,
            color: "rgba(255,255,255,0.8)",
        },
        exportContainer: {
            flexDirection: "row",
            paddingHorizontal: 20,
            marginBottom: 20,
            gap: 12,
        },
        exportButton: {
            flex: 1,
            borderRadius: 16,
            overflow: "hidden",
            elevation: 4,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        exportButtonContent: {
            padding: 16,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
        },
        exportButtonText: {
            color: "white",
            fontSize: 14,
            fontWeight: "600",
            marginLeft: 8,
        },
        summaryCard: {
            backgroundColor: colors.surface,
            margin: 20,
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
        summaryTitle: {
            fontSize: 18,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 16,
        },
        summaryRow: {
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 12,
        },
        summaryLabel: {
            fontSize: 16,
            color: colors.textSecondary,
        },
        summaryValue: {
            fontSize: 16,
            fontWeight: "600",
        },
        incomeValue: {
            color: colors.success,
        },
        expenseValue: {
            color: colors.danger,
        },
        balanceValue: {
            color: colors.text,
        },
        chartCard: {
            backgroundColor: colors.surface,
            margin: 20,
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
        chartTitle: {
            fontSize: 18,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 16,
            textAlign: "center",
        },
        chartContainer: {
            alignItems: "center",
        },
        noDataContainer: {
            alignItems: "center",
            padding: 40,
        },
        noDataText: {
            color: colors.textSecondary,
            fontSize: 16,
            textAlign: "center",
            marginTop: 16,
        },
        statsGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            margin: 20,
            marginTop: 0,
            gap: 12,
        },
        statCard: {
            width: (screenWidth - 64) / 2,
            borderRadius: 16,
            overflow: "hidden",
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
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
    })

    const totalTransactions = transactions.length
    const avgTransaction = totalTransactions > 0 ? (totalIncome + totalExpense) / totalTransactions : 0
    const thisMonthTransactions = transactions.filter((t) => {
        const transactionDate = new Date(t.date)
        const now = new Date()
        return transactionDate.getMonth() === now.getMonth() && transactionDate.getFullYear() === now.getFullYear()
    }).length

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={["#8B5CF6", "#7C3AED", "#6D28D9", "#5B21B6"]} style={styles.gradientBackground} />

            <View style={styles.header}>
                <Text style={styles.title}>Relatórios</Text>
                <Text style={styles.subtitle}>Análise completa das suas finanças</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Botões de Exportação */}
                <View style={styles.exportContainer}>
                    <TouchableOpacity style={styles.exportButton} onPress={exportToPDF}>
                        <LinearGradient colors={["#EF4444", "#DC2626"]} style={styles.exportButtonContent}>
                            <Ionicons name="document-text" size={20} color="white" />
                            <Text style={styles.exportButtonText}>Exportar PDF</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.exportButton} onPress={exportToExcel}>
                        <LinearGradient colors={["#10B981", "#059669"]} style={styles.exportButtonContent}>
                            <Ionicons name="grid" size={20} color="white" />
                            <Text style={styles.exportButtonText}>Exportar Excel</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* Resumo Financeiro */}
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryTitle}>Resumo Financeiro</Text>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Total de Receitas</Text>
                        <Text style={[styles.summaryValue, styles.incomeValue]}>{formatCurrency(totalIncome)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Total de Despesas</Text>
                        <Text style={[styles.summaryValue, styles.expenseValue]}>{formatCurrency(totalExpense)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Saldo Atual</Text>
                        <Text
                            style={[
                                styles.summaryValue,
                                styles.balanceValue,
                                { color: balance >= 0 ? colors.success : colors.danger },
                            ]}
                        >
                            {formatCurrency(balance)}
                        </Text>
                    </View>
                </View>

                {/* Estatísticas Rápidas */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <LinearGradient colors={["#8B5CF6", "#7C3AED"]} style={styles.statCardContent}>
                            <Ionicons name="receipt-outline" size={24} color="white" style={styles.statIcon} />
                            <Text style={styles.statValue}>{totalTransactions}</Text>
                            <Text style={styles.statLabel}>Total de{"\n"}Transações</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient colors={["#10B981", "#059669"]} style={styles.statCardContent}>
                            <Ionicons name="trending-up" size={24} color="white" style={styles.statIcon} />
                            <Text style={styles.statValue}>{formatCurrency(avgTransaction)}</Text>
                            <Text style={styles.statLabel}>Média por{"\n"}Transação</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient colors={["#F59E0B", "#D97706"]} style={styles.statCardContent}>
                            <Ionicons name="calendar-outline" size={24} color="white" style={styles.statIcon} />
                            <Text style={styles.statValue}>{thisMonthTransactions}</Text>
                            <Text style={styles.statLabel}>Transações{"\n"}Este Mês</Text>
                        </LinearGradient>
                    </View>

                    <View style={styles.statCard}>
                        <LinearGradient colors={["#EC4899", "#DB2777"]} style={styles.statCardContent}>
                            <Ionicons name="pie-chart-outline" size={24} color="white" style={styles.statIcon} />
                            <Text style={styles.statValue}>{Object.keys(expensesByCategory).length}</Text>
                            <Text style={styles.statLabel}>Categorias{"\n"}Ativas</Text>
                        </LinearGradient>
                    </View>
                </View>

                {/* Gráfico de Despesas por Categoria */}
                {pieData.length > 0 ? (
                    <View style={styles.chartCard}>
                        <Text style={styles.chartTitle}>Despesas por Categoria</Text>
                        <View style={styles.chartContainer}>
                            <PieChart
                                data={pieData}
                                width={screenWidth - 80}
                                height={220}
                                chartConfig={chartConfig}
                                accessor="amount"
                                backgroundColor="transparent"
                                paddingLeft="15"
                                absolute
                            />
                        </View>
                    </View>
                ) : (
                    <View style={styles.chartCard}>
                        <Text style={styles.chartTitle}>Despesas por Categoria</Text>
                        <View style={styles.noDataContainer}>
                            <Ionicons name="pie-chart-outline" size={64} color={colors.textSecondary} />
                            <Text style={styles.noDataText}>Nenhuma despesa registrada ainda</Text>
                        </View>
                    </View>
                )}

                {/* Gráfico de Despesas dos Últimos 7 Dias */}
                {dailyExpenses.some((expense) => expense > 0) ? (
                    <View style={styles.chartCard}>
                        <Text style={styles.chartTitle}>Despesas dos Últimos 7 Dias</Text>
                        <View style={styles.chartContainer}>
                            <BarChart
                                data={barData}
                                width={screenWidth - 80}
                                height={220}
                                chartConfig={chartConfig}
                                verticalLabelRotation={0}
                                showValuesOnTopOfBars
                                fromZero yAxisLabel={""} yAxisSuffix={""} />
                        </View>
                    </View>
                ) : (
                    <View style={styles.chartCard}>
                        <Text style={styles.chartTitle}>Despesas dos Últimos 7 Dias</Text>
                        <View style={styles.noDataContainer}>
                            <Ionicons name="bar-chart-outline" size={64} color={colors.textSecondary} />
                            <Text style={styles.noDataText}>Nenhuma despesa nos últimos 7 dias</Text>
                        </View>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    )
}
