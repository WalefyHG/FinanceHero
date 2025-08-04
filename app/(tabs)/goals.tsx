"use client"

import { useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Alert, TextInput } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import Modal from "react-native-modal"
import { useTheme } from "../../src/contexts/ThemeContext"
import { useFinance } from "../../src/contexts/FinanceContext"
import * as Haptics from "expo-haptics"

export default function GoalsScreen() {
    const { colors } = useTheme()
    const { goals, monthlyGoal, setMonthlyGoal, addGoal, updateGoal, deleteGoal, totalExpense } = useFinance()
    const [modalVisible, setModalVisible] = useState(false)
    const [monthlyGoalInput, setMonthlyGoalInput] = useState(monthlyGoal.toString())
    const [newGoal, setNewGoal] = useState({
        name: "",
        targetAmount: "",
        deadline: "",
        category: "",
    })

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(amount)
    }

    const handleSaveMonthlyGoal = () => {
        const amount = Number.parseFloat(monthlyGoalInput.replace(",", "."))
        if (!isNaN(amount) && amount >= 0) {
            setMonthlyGoal(amount)
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            Alert.alert("Sucesso", "Meta mensal atualizada!")
        } else {
            Alert.alert("Erro", "Digite um valor válido")
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
        }
    }

    const handleAddGoal = () => {
        if (!newGoal.name || !newGoal.targetAmount) {
            Alert.alert("Erro", "Preencha pelo menos o nome e valor da meta")
            return
        }

        const amount = Number.parseFloat(newGoal.targetAmount.replace(",", "."))
        if (isNaN(amount) || amount <= 0) {
            Alert.alert("Erro", "Digite um valor válido")
            return
        }

        addGoal({
            name: newGoal.name,
            targetAmount: amount,
            currentAmount: 0,
            deadline: newGoal.deadline || new Date().toISOString().split("T")[0],
            category: newGoal.category || "Geral",
            priority: "medium"
        })

        setNewGoal({ name: "", targetAmount: "", deadline: "", category: "" })
        setModalVisible(false)
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }

    const monthlyProgress = monthlyGoal > 0 ? Math.min((totalExpense / monthlyGoal) * 100, 100) : 0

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
        monthlyGoalCard: {
            backgroundColor: colors.surface,
            margin: 20,
            padding: 20,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
        },
        cardTitle: {
            fontSize: 18,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 16,
        },
        inputRow: {
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
        },
        input: {
            flex: 1,
            backgroundColor: colors.background,
            borderRadius: 8,
            padding: 12,
            color: colors.text,
            borderWidth: 1,
            borderColor: colors.border,
            marginRight: 12,
        },
        saveButton: {
            backgroundColor: colors.primary,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: 8,
        },
        saveButtonText: {
            color: "white",
            fontWeight: "600",
        },
        progressContainer: {
            marginBottom: 12,
        },
        progressBar: {
            height: 8,
            backgroundColor: colors.border,
            borderRadius: 4,
            marginBottom: 8,
        },
        progressFill: {
            height: "100%",
            borderRadius: 4,
        },
        progressText: {
            fontSize: 14,
            color: colors.textSecondary,
        },
        addButton: {
            backgroundColor: colors.primary,
            margin: 20,
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
        },
        addButtonText: {
            color: "white",
            fontSize: 16,
            fontWeight: "bold",
            marginLeft: 8,
        },
        goalItem: {
            backgroundColor: colors.surface,
            marginHorizontal: 20,
            marginBottom: 12,
            padding: 16,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
        },
        goalHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
        },
        goalName: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
            flex: 1,
        },
        goalAmount: {
            fontSize: 14,
            color: colors.textSecondary,
        },
        goalProgress: {
            height: 6,
            backgroundColor: colors.border,
            borderRadius: 3,
            marginBottom: 8,
        },
        goalProgressFill: {
            height: "100%",
            backgroundColor: colors.success,
            borderRadius: 3,
        },
        goalDetails: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        goalCategory: {
            fontSize: 12,
            color: colors.textSecondary,
        },
        deleteButton: {
            padding: 4,
        },
        modalContent: {
            backgroundColor: colors.background,
            borderRadius: 20,
            padding: 20,
            margin: 20,
        },
        modalHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
        },
        modalTitle: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
        },
        closeButton: {
            padding: 4,
        },
        inputContainer: {
            marginBottom: 16,
        },
        label: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
            marginBottom: 8,
        },
        modalInput: {
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 16,
            fontSize: 16,
            color: colors.text,
            borderWidth: 1,
            borderColor: colors.border,
        },
        submitButton: {
            backgroundColor: colors.primary,
            borderRadius: 12,
            padding: 16,
            alignItems: "center",
            marginTop: 20,
        },
        submitButtonText: {
            color: "white",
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
    })

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Metas Financeiras</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Meta Mensal */}
                <View style={styles.monthlyGoalCard}>
                    <Text style={styles.cardTitle}>Meta de Gastos Mensal</Text>
                    <View style={styles.inputRow}>
                        <TextInput
                            style={styles.input}
                            placeholder="0,00"
                            placeholderTextColor={colors.textSecondary}
                            value={monthlyGoalInput}
                            onChangeText={setMonthlyGoalInput}
                            keyboardType="numeric"
                        />
                        <TouchableOpacity style={styles.saveButton} onPress={handleSaveMonthlyGoal}>
                            <Text style={styles.saveButtonText}>Salvar</Text>
                        </TouchableOpacity>
                    </View>
                    {monthlyGoal > 0 && (
                        <View style={styles.progressContainer}>
                            <View style={styles.progressBar}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        {
                                            width: `${monthlyProgress}%`,
                                            backgroundColor: monthlyProgress > 80 ? colors.danger : colors.success,
                                        },
                                    ]}
                                />
                            </View>
                            <Text style={styles.progressText}>
                                {formatCurrency(totalExpense)} de {formatCurrency(monthlyGoal)} ({monthlyProgress.toFixed(0)}%)
                            </Text>
                        </View>
                    )}
                </View>

                {/* Botão Adicionar Meta */}
                <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
                    <Ionicons name="add" size={24} color="white" />
                    <Text style={styles.addButtonText}>Nova Meta</Text>
                </TouchableOpacity>

                {/* Lista de Metas */}
                {goals.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="at-outline" size={64} color={colors.textSecondary} />
                        <Text style={styles.emptyText}>Nenhuma meta criada ainda.{"\n"}Crie sua primeira meta financeira!</Text>
                    </View>
                ) : (
                    goals.map((goal) => {
                        const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
                        return (
                            <View key={goal.id} style={styles.goalItem}>
                                <View style={styles.goalHeader}>
                                    <Text style={styles.goalName}>{goal.name}</Text>
                                    <TouchableOpacity
                                        style={styles.deleteButton}
                                        onPress={() => {
                                            Alert.alert("Excluir Meta", `Tem certeza que deseja excluir "${goal.name}"?`, [
                                                { text: "Cancelar", style: "cancel" },
                                                { text: "Excluir", style: "destructive", onPress: () => deleteGoal(goal.id) },
                                            ])
                                        }}
                                    >
                                        <Ionicons name="trash-outline" size={16} color={colors.danger} />
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.goalAmount}>
                                    {formatCurrency(goal.currentAmount)} de {formatCurrency(goal.targetAmount)}
                                </Text>
                                <View style={styles.goalProgress}>
                                    <View style={[styles.goalProgressFill, { width: `${progress}%` }]} />
                                </View>
                                <View style={styles.goalDetails}>
                                    <Text style={styles.goalCategory}>{goal.category}</Text>
                                    <Text style={styles.goalCategory}>{new Date(goal.deadline).toLocaleDateString("pt-BR")}</Text>
                                </View>
                            </View>
                        )
                    })
                )}
            </ScrollView>

            {/* Modal Nova Meta */}
            <Modal
                isVisible={modalVisible}
                onBackdropPress={() => setModalVisible(false)}
                onSwipeComplete={() => setModalVisible(false)}
                swipeDirection="down"
                style={{ margin: 0, justifyContent: "flex-end" }}
            >
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Nova Meta</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Nome da Meta</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Ex: Viagem de férias"
                            placeholderTextColor={colors.textSecondary}
                            value={newGoal.name}
                            onChangeText={(text) => setNewGoal({ ...newGoal, name: text })}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Valor Alvo</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder="0,00"
                            placeholderTextColor={colors.textSecondary}
                            value={newGoal.targetAmount}
                            onChangeText={(text) => setNewGoal({ ...newGoal, targetAmount: text })}
                            keyboardType="numeric"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Categoria (opcional)</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Ex: Viagem, Casa, Carro"
                            placeholderTextColor={colors.textSecondary}
                            value={newGoal.category}
                            onChangeText={(text) => setNewGoal({ ...newGoal, category: text })}
                        />
                    </View>

                    <TouchableOpacity style={styles.submitButton} onPress={handleAddGoal}>
                        <Text style={styles.submitButtonText}>Criar Meta</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </SafeAreaView>
    )
}
