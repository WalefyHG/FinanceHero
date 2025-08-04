"use client"

import { useState } from "react"
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ScrollView,
    Platform,
    Dimensions,
} from "react-native"
import Modal from "react-native-modal"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import { useTheme } from "../contexts/ThemeContext"
import { useFinance } from "../contexts/FinanceContext"
import * as Haptics from "expo-haptics"

const { width } = Dimensions.get("window")

interface AddTransactionModalProps {
    visible: boolean
    onClose: () => void
}

export default function AddTransactionModal({ visible, onClose }: AddTransactionModalProps) {
    const { colors } = useTheme()
    const { addTransaction, categories, accounts } = useFinance()
    const [type, setType] = useState<"income" | "expense">("expense")
    const [amount, setAmount] = useState("")
    const [category, setCategory] = useState("")
    const [description, setDescription] = useState("")
    const [selectedAccount, setSelectedAccount] = useState("")
    const [tags, setTags] = useState("")
    const [isRecurring, setIsRecurring] = useState(false)

    const availableCategories = categories.filter((cat) => cat.type === type)

    // Máscara para valor monetário
    const formatCurrency = (value: string) => {
        // Remove tudo que não é dígito
        const numericValue = value.replace(/\D/g, "")

        // Converte para número e divide por 100 para ter centavos
        const floatValue = Number.parseFloat(numericValue) / 100

        // Formata como moeda brasileira
        return floatValue.toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
    }

    const handleAmountChange = (text: string) => {
        const formatted = formatCurrency(text)
        setAmount(formatted)
    }

    const parseAmount = (formattedAmount: string) => {
        return Number.parseFloat(formattedAmount.replace(/\./g, "").replace(",", ".")) || 0
    }

    const handleSubmit = () => {
        if (!amount || !category) {
            Alert.alert("Erro", "Preencha o valor e selecione uma categoria")
            if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            }
            return
        }

        const numericAmount = parseAmount(amount)
        if (numericAmount <= 0) {
            Alert.alert("Erro", "Digite um valor válido")
            if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            }
            return
        }

        const transactionTags = tags
            .split(",")
            .map((tag) => tag.trim())
            .filter((tag) => tag.length > 0)

        addTransaction({
            type,
            amount: numericAmount,
            category,
            description,
            date: new Date().toISOString().split("T")[0],
            account: selectedAccount || accounts[0]?.id,
            tags: transactionTags,
            recurring: isRecurring,
            recurringType: isRecurring ? "monthly" : undefined,
        })

        // Reset form
        setAmount("")
        setCategory("")
        setDescription("")
        setSelectedAccount("")
        setTags("")
        setIsRecurring(false)
        setType("expense")
        onClose()

        if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        }
    }

    const handleTypeChange = (newType: "income" | "expense") => {
        setType(newType)
        setCategory("")
        if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        }
    }

    const handleCategorySelect = (categoryName: string) => {
        setCategory(categoryName)
        if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        }
    }

    const styles = StyleSheet.create({
        modalContainer: {
            margin: 0,
            justifyContent: "flex-end",
        },
        modalContent: {
            backgroundColor: colors.background,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingTop: 8,
            maxHeight: "90%",
            minHeight: "70%",
        },
        dragIndicator: {
            width: 40,
            height: 4,
            backgroundColor: colors.border,
            borderRadius: 2,
            alignSelf: "center",
            marginBottom: 20,
        },
        header: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 20,
            marginBottom: 24,
        },
        title: {
            fontSize: 24,
            fontWeight: "bold",
            color: colors.text,
        },
        closeButton: {
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: colors.surface,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: colors.border,
        },
        typeSelector: {
            flexDirection: "row",
            marginHorizontal: 20,
            marginBottom: 24,
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 4,
            borderWidth: 1,
            borderColor: colors.border,
        },
        typeButton: {
            flex: 1,
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 12,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
        },
        typeButtonActive: {
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.2,
            shadowRadius: 2,
        },
        typeIcon: {
            marginRight: 8,
        },
        typeText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
        },
        typeTextActive: {
            color: "white",
        },
        scrollContent: {
            paddingHorizontal: 20,
        },
        inputContainer: {
            marginBottom: 20,
        },
        label: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
            marginBottom: 8,
        },
        inputWrapper: {
            position: "relative",
        },
        input: {
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            fontSize: 18,
            color: colors.text,
            borderWidth: 1,
            borderColor: colors.border,
            fontWeight: "600",
        },
        currencySymbol: {
            position: "absolute",
            left: 16,
            top: 18,
            fontSize: 18,
            color: colors.primary,
            fontWeight: "bold",
        },
        amountInput: {
            paddingLeft: 40,
            textAlign: "right",
        },
        accountSelector: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginTop: 8,
        },
        accountButton: {
            backgroundColor: colors.surface,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
        },
        accountButtonActive: {
            borderColor: colors.primary,
            backgroundColor: colors.primary + "20",
        },
        accountText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: "500",
            marginLeft: 4,
        },
        accountTextActive: {
            color: colors.primary,
            fontWeight: "600",
        },
        categoriesContainer: {
            marginBottom: 20,
        },
        categoriesGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            marginTop: 8,
            gap: 8,
        },
        categoryButton: {
            backgroundColor: colors.surface,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
            minWidth: (width - 56) / 3,
            justifyContent: "center",
        },
        categoryButtonActive: {
            borderColor: colors.primary,
            elevation: 2,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
        },
        categoryIcon: {
            marginRight: 6,
        },
        categoryText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: "500",
        },
        categoryTextActive: {
            color: colors.primary,
            fontWeight: "600",
        },
        recurringContainer: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: colors.surface,
            padding: 16,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 20,
        },
        recurringText: {
            fontSize: 16,
            color: colors.text,
            fontWeight: "500",
        },
        switch: {
            transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
        },
        submitButton: {
            marginHorizontal: 20,
            marginBottom: 20,
            borderRadius: 16,
            overflow: "hidden",
            elevation: 4,
            shadowColor: "#8B5CF6",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
        },
        submitButtonContent: {
            paddingVertical: 16,
            paddingHorizontal: 24,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
        },
        submitButtonText: {
            color: "white",
            fontSize: 18,
            fontWeight: "bold",
            marginLeft: 8,
        },
        submitButtonDisabled: {
            opacity: 0.5,
        },
    })

    return (
        <Modal
            isVisible={visible}
            onBackdropPress={onClose}
            onSwipeComplete={onClose}
            swipeDirection="down"
            style={styles.modalContainer}
            backdropOpacity={0.5}
            animationIn="slideInUp"
            animationOut="slideOutDown"
        >
            <View style={styles.modalContent}>
                <View style={styles.dragIndicator} />

                <View style={styles.header}>
                    <Text style={styles.title}>Nova Transação</Text>
                    <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                        <Ionicons name="close" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>

                <View style={styles.typeSelector}>
                    <TouchableOpacity
                        style={[styles.typeButton, type === "income" && styles.typeButtonActive]}
                        onPress={() => handleTypeChange("income")}
                    >
                        {type === "income" ? (
                            <LinearGradient colors={["#10B981", "#059669"]} style={[StyleSheet.absoluteFill, { borderRadius: 12 }]} />
                        ) : null}
                        <Ionicons
                            name="trending-up"
                            size={20}
                            color={type === "income" ? "white" : colors.success}
                            style={styles.typeIcon}
                        />
                        <Text style={[styles.typeText, type === "income" && styles.typeTextActive]}>Receita</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.typeButton, type === "expense" && styles.typeButtonActive]}
                        onPress={() => handleTypeChange("expense")}
                    >
                        {type === "expense" ? (
                            <LinearGradient colors={["#EF4444", "#DC2626"]} style={[StyleSheet.absoluteFill, { borderRadius: 12 }]} />
                        ) : null}
                        <Ionicons
                            name="trending-down"
                            size={20}
                            color={type === "expense" ? "white" : colors.danger}
                            style={styles.typeIcon}
                        />
                        <Text style={[styles.typeText, type === "expense" && styles.typeTextActive]}>Despesa</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Valor</Text>
                        <View style={styles.inputWrapper}>
                            <Text style={styles.currencySymbol}>R$</Text>
                            <TextInput
                                style={[styles.input, styles.amountInput]}
                                placeholder="0,00"
                                placeholderTextColor={colors.textSecondary}
                                value={amount}
                                onChangeText={handleAmountChange}
                                keyboardType="numeric"
                            />
                        </View>
                    </View>

                    {accounts.length > 0 && (
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Conta</Text>
                            <View style={styles.accountSelector}>
                                {accounts.map((account) => (
                                    <TouchableOpacity
                                        key={account.id}
                                        style={[styles.accountButton, selectedAccount === account.id && styles.accountButtonActive]}
                                        onPress={() => setSelectedAccount(account.id)}
                                    >
                                        <View
                                            style={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: 4,
                                                backgroundColor: account.color,
                                            }}
                                        />
                                        <Text style={[styles.accountText, selectedAccount === account.id && styles.accountTextActive]}>
                                            {account.name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    <View style={styles.categoriesContainer}>
                        <Text style={styles.label}>Categoria</Text>
                        <View style={styles.categoriesGrid}>
                            {availableCategories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[styles.categoryButton, category === cat.name && styles.categoryButtonActive]}
                                    onPress={() => handleCategorySelect(cat.name)}
                                >
                                    {category === cat.name ? (
                                        <LinearGradient
                                            colors={[colors.primary + "20", colors.primary + "10"]}
                                            style={[StyleSheet.absoluteFill, { borderRadius: 16 }]}
                                        />
                                    ) : null}
                                    <Ionicons
                                        name={cat.icon as any}
                                        size={16}
                                        color={category === cat.name ? colors.primary : cat.color}
                                        style={styles.categoryIcon}
                                    />
                                    <Text style={[styles.categoryText, category === cat.name && styles.categoryTextActive]}>
                                        {cat.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Descrição (opcional)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Adicione uma descrição..."
                            placeholderTextColor={colors.textSecondary}
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Tags (opcional)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: trabalho, casa, urgente (separadas por vírgula)"
                            placeholderTextColor={colors.textSecondary}
                            value={tags}
                            onChangeText={setTags}
                        />
                    </View>

                    <View style={styles.recurringContainer}>
                        <Text style={styles.recurringText}>Transação recorrente</Text>
                        <TouchableOpacity style={styles.switch} onPress={() => setIsRecurring(!isRecurring)}>
                            <Ionicons
                                name={isRecurring ? "toggle" : "toggle-outline"}
                                size={32}
                                color={isRecurring ? colors.primary : colors.textSecondary}
                            />
                        </TouchableOpacity>
                    </View>
                </ScrollView>

                <TouchableOpacity
                    style={[styles.submitButton, (!amount || !category) && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={!amount || !category}
                >
                    <LinearGradient colors={["#8B5CF6", "#7C3AED", "#6D28D9"]} style={styles.submitButtonContent}>
                        <Ionicons name="checkmark-circle" size={24} color="white" />
                        <Text style={styles.submitButtonText}>Adicionar Transação</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </Modal>
    )
}
