"use client"

import { useState } from "react"
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    Alert,
    Switch,
    ScrollView,
    TextInput,
    Dimensions,
    Platform,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { LinearGradient } from "expo-linear-gradient"
import Modal from "react-native-modal"
import * as FileSystem from "expo-file-system"
import * as Sharing from "expo-sharing"
import * as DocumentPicker from "expo-document-picker"
import { useTheme } from "../../src/contexts/ThemeContext"
import { useAuth } from "../../src/contexts/AuthContext"
import { useFinance } from "../../src/contexts/FinanceContext"
import { useNotification } from "../../src/contexts/NotificationContext"
import * as Haptics from "expo-haptics"

const { width } = Dimensions.get("window")

export default function ProfileScreen() {
    const { colors, toggleTheme, isDark } = useTheme()
    const { user, logout, enableBiometric, disableBiometric, isBiometricAvailable, updateProfile } = useAuth()
    const { hasPermission, requestPermission } = useNotification()
    const {
        exportData,
        importData,
        settings,
        updateSettings,
        transactions,
        categories,
        addCategory,
        deleteCategory,
        accounts,
        addAccount,
        deleteAccount,
    } = useFinance()

    const [editProfileModal, setEditProfileModal] = useState(false)
    const [backupModal, setBackupModal] = useState(false)
    const [categoriesModal, setCategoriesModal] = useState(false)
    const [accountsModal, setAccountsModal] = useState(false)
    const [securityModal, setSecurityModal] = useState(false)
    const [statsModal, setStatsModal] = useState(false)
    const [settingsModal, setSettingsModal] = useState(false)

    const [editName, setEditName] = useState(user?.name || "")
    const [editEmail, setEditEmail] = useState(user?.email || "")
    const [newCategoryName, setNewCategoryName] = useState("")
    const [newCategoryType, setNewCategoryType] = useState<"income" | "expense">("expense")
    const [newAccountName, setNewAccountName] = useState("")
    const [newAccountType, setNewAccountType] = useState<"checking" | "savings" | "credit" | "investment">("checking")

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
        }).format(amount)
    }

    const handleLogout = () => {
        Alert.alert("Sair", "Tem certeza que deseja sair da sua conta?", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Sair",
                style: "destructive",
                onPress: () => {
                    logout()
                    if (Platform.OS !== "web") {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                    }
                },
            },
        ])
    }

    const handleToggleTheme = () => {
        toggleTheme()
        if (Platform.OS !== "web") {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        }
    }

    const handleBiometricToggle = async () => {
        if (user?.biometricEnabled) {
            await disableBiometric()
            Alert.alert("Sucesso", "Autenticação biométrica desativada")
        } else {
            const success = await enableBiometric()
            if (success) {
                Alert.alert("Sucesso", "Autenticação biométrica ativada")
                if (Platform.OS !== "web") {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                }
            } else {
                Alert.alert("Erro", "Não foi possível ativar a autenticação biométrica")
                if (Platform.OS !== "web") {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
                }
            }
        }
    }

    const handleNotificationToggle = async () => {
        if (!hasPermission) {
            const granted = await requestPermission()
            if (granted) {
                Alert.alert("Sucesso", "Notificações ativadas!")
                if (Platform.OS !== "web") {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                }
            } else {
                Alert.alert("Erro", "Permissão de notificação negada")
                if (Platform.OS !== "web") {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
                }
            }
        }
    }

    const handleExportData = async () => {
        try {
            const data = await exportData()
            const fileName = `backup-financas-${new Date().toISOString().split("T")[0]}.json`
            const fileUri = FileSystem.documentDirectory + fileName

            await FileSystem.writeAsStringAsync(fileUri, data)

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(fileUri, {
                    mimeType: "application/json",
                    dialogTitle: "Backup dos Dados Financeiros",
                })
            }

            Alert.alert("✅ Sucesso!", "Backup criado e compartilhado com sucesso!")
        } catch (error) {
            Alert.alert("❌ Erro", "Não foi possível criar o backup")
            console.error(error)
        }
    }

    const handleImportData = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: "application/json",
                copyToCacheDirectory: true,
            })

            if (!result.canceled && result.assets[0]) {
                const fileContent = await FileSystem.readAsStringAsync(result.assets[0].uri)
                const success = await importData(fileContent)

                if (success) {
                    Alert.alert("✅ Sucesso!", "Dados importados com sucesso!")
                    if (Platform.OS !== "web") {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                    }
                } else {
                    Alert.alert("❌ Erro", "Arquivo inválido ou corrompido")
                }
            }
        } catch (error) {
            Alert.alert("❌ Erro", "Não foi possível importar os dados")
            console.error(error)
        }
    }

    const handleUpdateProfile = async () => {
        if (!editName.trim() || !editEmail.trim()) {
            Alert.alert("Erro", "Preencha todos os campos")
            return
        }

        const success = await updateProfile({
            name: editName.trim(),
            email: editEmail.trim(),
        })

        if (success) {
            Alert.alert("✅ Sucesso!", "Perfil atualizado com sucesso!")
            setEditProfileModal(false)
            if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            }
        } else {
            Alert.alert("❌ Erro", "Não foi possível atualizar o perfil")
        }
    }

    const handleAddCategory = () => {
        if (!newCategoryName.trim()) {
            Alert.alert("Erro", "Digite o nome da categoria")
            return
        }

        const colors = ["#EF4444", "#F97316", "#8B5CF6", "#EC4899", "#3B82F6", "#06B6D4", "#10B981", "#F59E0B"]
        const icons = ["star", "heart", "home", "car", "restaurant", "medical", "school", "game-controller"]

        addCategory({
            name: newCategoryName.trim(),
            type: newCategoryType,
            color: colors[Math.floor(Math.random() * colors.length)],
            icon: icons[Math.floor(Math.random() * icons.length)],
        })

        setNewCategoryName("")
        Alert.alert("✅ Sucesso!", "Categoria adicionada com sucesso!")
        if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        }
    }

    const handleAddAccount = () => {
        if (!newAccountName.trim()) {
            Alert.alert("Erro", "Digite o nome da conta")
            return
        }

        const colors = ["#8B5CF6", "#10B981", "#EF4444", "#F59E0B", "#3B82F6", "#EC4899"]

        addAccount({
            name: newAccountName.trim(),
            type: newAccountType,
            balance: 0,
            color: colors[Math.floor(Math.random() * colors.length)],
        })

        setNewAccountName("")
        Alert.alert("✅ Sucesso!", "Conta adicionada com sucesso!")
        if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        }
    }

    const getAccountTypeLabel = (type: string) => {
        switch (type) {
            case "checking":
                return "Conta Corrente"
            case "savings":
                return "Poupança"
            case "credit":
                return "Cartão de Crédito"
            case "investment":
                return "Investimento"
            default:
                return type
        }
    }

    const getStats = () => {
        const totalTransactions = transactions.length
        const thisMonth = transactions.filter((t) => {
            const date = new Date(t.date)
            const now = new Date()
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
        })

        const avgTransaction =
            totalTransactions > 0 ? transactions.reduce((sum, t) => sum + t.amount, 0) / totalTransactions : 0

        return {
            totalTransactions,
            thisMonthTransactions: thisMonth.length,
            avgTransaction,
            categoriesCount: categories.length,
            accountsCount: accounts.length,
        }
    }

    const stats = getStats()

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
        },
        scrollContainer: {
            flexGrow: 1,
            paddingBottom: 100, // Espaço extra para o botão de logout
        },
        gradientBackground: {
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 250,
        },
        header: {
            padding: 20,
            paddingTop: 60,
            alignItems: "center",
            zIndex: 1,
        },
        avatar: {
            width: 100,
            height: 100,
            borderRadius: 50,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
            elevation: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        avatarGradient: {
            width: "100%",
            height: "100%",
            borderRadius: 50,
            alignItems: "center",
            justifyContent: "center",
        },
        avatarText: {
            color: "white",
            fontSize: 36,
            fontWeight: "bold",
            textShadowColor: "rgba(0,0,0,0.3)",
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
        },
        userName: {
            fontSize: 28,
            fontWeight: "bold",
            color: "white",
            marginBottom: 4,
            textShadowColor: "rgba(0,0,0,0.3)",
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
        },
        userEmail: {
            fontSize: 16,
            color: "rgba(255,255,255,0.9)",
            textShadowColor: "rgba(0,0,0,0.3)",
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 2,
        },
        editProfileButton: {
            marginTop: 12,
            backgroundColor: "rgba(255,255,255,0.2)",
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.3)",
        },
        editProfileText: {
            color: "white",
            fontSize: 14,
            fontWeight: "600",
        },
        menuContainer: {
            padding: 20,
            paddingTop: 0,
        },
        sectionTitle: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 16,
            marginTop: 24,
        },
        menuGrid: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
        },
        menuCard: {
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
        menuIcon: {
            marginBottom: 8,
        },
        menuText: {
            fontSize: 14,
            color: colors.text,
            fontWeight: "600",
            textAlign: "center",
        },
        menuItem: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surface,
            padding: 16,
            borderRadius: 12,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
        },
        menuItemIcon: {
            marginRight: 16,
        },
        menuItemText: {
            flex: 1,
            fontSize: 16,
            color: colors.text,
            fontWeight: "500",
        },
        menuArrow: {
            marginLeft: 8,
        },
        switchContainer: {
            marginLeft: 8,
        },
        logoutButton: {
            margin: 20,
            borderRadius: 16,
            overflow: "hidden",
            elevation: 4,
            shadowColor: "#EF4444",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
        },
        logoutButtonContent: {
            padding: 16,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
        },
        logoutText: {
            color: "white",
            fontSize: 16,
            fontWeight: "bold",
            marginLeft: 8,
        },
        versionText: {
            textAlign: "center",
            color: colors.textSecondary,
            fontSize: 12,
            marginBottom: 20,
        },
        modalContent: {
            backgroundColor: colors.background,
            borderRadius: 20,
            padding: 20,
            margin: 20,
            maxHeight: "80%",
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
        input: {
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 16,
            fontSize: 16,
            color: colors.text,
            borderWidth: 1,
            borderColor: colors.border,
            marginBottom: 16,
        },
        button: {
            backgroundColor: colors.primary,
            borderRadius: 12,
            padding: 16,
            alignItems: "center",
            marginTop: 10,
        },
        buttonText: {
            color: "white",
            fontSize: 16,
            fontWeight: "bold",
        },
        categoryItem: {
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.surface,
            padding: 12,
            borderRadius: 12,
            marginBottom: 8,
            borderWidth: 1,
            borderColor: colors.border,
        },
        categoryIcon: {
            marginRight: 12,
        },
        categoryInfo: {
            flex: 1,
        },
        categoryName: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
        },
        categoryType: {
            fontSize: 12,
            color: colors.textSecondary,
        },
        deleteButton: {
            padding: 8,
        },
        typeSelector: {
            flexDirection: "row",
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 4,
            marginBottom: 16,
        },
        typeButton: {
            flex: 1,
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 8,
            alignItems: "center",
        },
        typeButtonActive: {
            backgroundColor: colors.primary,
        },
        typeButtonText: {
            fontSize: 14,
            fontWeight: "600",
            color: colors.text,
        },
        typeButtonTextActive: {
            color: "white",
        },
        statCard: {
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.border,
            flexDirection: "row",
            alignItems: "center",
        },
        statIcon: {
            marginRight: 16,
        },
        statInfo: {
            flex: 1,
        },
        statValue: {
            fontSize: 20,
            fontWeight: "bold",
            color: colors.text,
        },
        statLabel: {
            fontSize: 14,
            color: colors.textSecondary,
        },
    })

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient colors={["#8B5CF6", "#7C3AED", "#6D28D9", "#5B21B6"]} style={styles.gradientBackground} />

            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                bounces={true}
            >
                <View style={styles.header}>
                    <View style={styles.avatar}>
                        <LinearGradient colors={["#8B5CF6", "#7C3AED"]} style={styles.avatarGradient}>
                            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
                        </LinearGradient>
                    </View>
                    <Text style={styles.userName}>{user?.name}</Text>
                    <Text style={styles.userEmail}>{user?.email}</Text>
                    <TouchableOpacity style={styles.editProfileButton} onPress={() => setEditProfileModal(true)}>
                        <Text style={styles.editProfileText}>Editar Perfil</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.menuContainer}>
                    <Text style={styles.sectionTitle}>Funcionalidades</Text>
                    <View style={styles.menuGrid}>
                        <TouchableOpacity style={styles.menuCard} onPress={() => setStatsModal(true)}>
                            <Ionicons name="analytics" size={32} color={colors.primary} style={styles.menuIcon} />
                            <Text style={styles.menuText}>Estatísticas</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.menuCard} onPress={() => setBackupModal(true)}>
                            <Ionicons name="cloud-upload" size={32} color={colors.primary} style={styles.menuIcon} />
                            <Text style={styles.menuText}>Backup</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.menuCard} onPress={() => setCategoriesModal(true)}>
                            <Ionicons name="pricetags" size={32} color={colors.primary} style={styles.menuIcon} />
                            <Text style={styles.menuText}>Categorias</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.menuCard} onPress={() => setAccountsModal(true)}>
                            <Ionicons name="card" size={32} color={colors.primary} style={styles.menuIcon} />
                            <Text style={styles.menuText}>Contas</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.menuCard} onPress={() => setSecurityModal(true)}>
                            <Ionicons name="shield-checkmark" size={32} color={colors.primary} style={styles.menuIcon} />
                            <Text style={styles.menuText}>Segurança</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.menuCard} onPress={() => setSettingsModal(true)}>
                            <Ionicons name="settings" size={32} color={colors.primary} style={styles.menuIcon} />
                            <Text style={styles.menuText}>Configurações</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.sectionTitle}>Aparência</Text>
                    <TouchableOpacity style={styles.menuItem} onPress={handleToggleTheme}>
                        <Ionicons name={isDark ? "sunny" : "moon"} size={24} color={colors.primary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Tema {isDark ? "Claro" : "Escuro"}</Text>
                        <Switch
                            value={isDark}
                            onValueChange={handleToggleTheme}
                            trackColor={{ false: colors.border, true: colors.primary }}
                            thumbColor={colors.text}
                            style={styles.switchContainer}
                        />
                    </TouchableOpacity>

                    <Text style={styles.sectionTitle}>Notificações</Text>
                    <TouchableOpacity style={styles.menuItem} onPress={handleNotificationToggle}>
                        <Ionicons name="notifications-outline" size={24} color={colors.primary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Lembretes Financeiros</Text>
                        <Switch
                            value={hasPermission}
                            onValueChange={handleNotificationToggle}
                            trackColor={{ false: colors.border, true: colors.primary }}
                            thumbColor={colors.text}
                            style={styles.switchContainer}
                        />
                    </TouchableOpacity>

                    {isBiometricAvailable && (
                        <>
                            <Text style={styles.sectionTitle}>Segurança</Text>
                            <TouchableOpacity style={styles.menuItem} onPress={handleBiometricToggle}>
                                <Ionicons name="finger-print" size={24} color={colors.primary} style={styles.menuItemIcon} />
                                <Text style={styles.menuItemText}>Autenticação Biométrica</Text>
                                <Switch
                                    value={user?.biometricEnabled || false}
                                    onValueChange={handleBiometricToggle}
                                    trackColor={{ false: colors.border, true: colors.primary }}
                                    thumbColor={colors.text}
                                    style={styles.switchContainer}
                                />
                            </TouchableOpacity>
                        </>
                    )}

                    <Text style={styles.sectionTitle}>Suporte</Text>
                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="help-circle-outline" size={24} color={colors.primary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Central de Ajuda</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="information-circle-outline" size={24} color={colors.primary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Sobre o App</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <Text style={styles.versionText}>Versão 2.0.0 - Build 2024.1</Text>
                </View>

                {/* Botão de Logout - Agora dentro do ScrollView */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <LinearGradient colors={["#EF4444", "#DC2626"]} style={styles.logoutButtonContent}>
                        <Ionicons name="log-out-outline" size={24} color="white" />
                        <Text style={styles.logoutText}>Sair da Conta</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </ScrollView>

            {/* Modal Editar Perfil */}
            <Modal isVisible={editProfileModal} onBackdropPress={() => setEditProfileModal(false)}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Editar Perfil</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setEditProfileModal(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Nome completo"
                        placeholderTextColor={colors.textSecondary}
                        value={editName}
                        onChangeText={setEditName}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        placeholderTextColor={colors.textSecondary}
                        value={editEmail}
                        onChangeText={setEditEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <TouchableOpacity style={styles.button} onPress={handleUpdateProfile}>
                        <Text style={styles.buttonText}>Salvar Alterações</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Modal Backup */}
            <Modal isVisible={backupModal} onBackdropPress={() => setBackupModal(false)}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Backup & Restauração</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setBackupModal(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.menuItem} onPress={handleExportData}>
                        <Ionicons name="cloud-upload" size={24} color={colors.success} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Criar Backup</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={handleImportData}>
                        <Ionicons name="cloud-download" size={24} color={colors.primary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Restaurar Backup</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <View style={styles.menuItem}>
                        <Ionicons name="information-circle" size={24} color={colors.warning} style={styles.menuItemIcon} />
                        <Text style={[styles.menuItemText, { fontSize: 14, color: colors.textSecondary }]}>
                            O backup inclui todas as suas transações, metas, categorias e configurações.
                        </Text>
                    </View>
                </View>
            </Modal>

            {/* Modal Categorias */}
            <Modal isVisible={categoriesModal} onBackdropPress={() => setCategoriesModal(false)}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Gerenciar Categorias</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setCategoriesModal(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.typeSelector}>
                        <TouchableOpacity
                            style={[styles.typeButton, newCategoryType === "income" && styles.typeButtonActive]}
                            onPress={() => setNewCategoryType("income")}
                        >
                            <Text style={[styles.typeButtonText, newCategoryType === "income" && styles.typeButtonTextActive]}>
                                Receita
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.typeButton, newCategoryType === "expense" && styles.typeButtonActive]}
                            onPress={() => setNewCategoryType("expense")}
                        >
                            <Text style={[styles.typeButtonText, newCategoryType === "expense" && styles.typeButtonTextActive]}>
                                Despesa
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Nome da nova categoria"
                        placeholderTextColor={colors.textSecondary}
                        value={newCategoryName}
                        onChangeText={setNewCategoryName}
                    />

                    <TouchableOpacity style={styles.button} onPress={handleAddCategory}>
                        <Text style={styles.buttonText}>Adicionar Categoria</Text>
                    </TouchableOpacity>

                    <ScrollView style={{ maxHeight: 300, marginTop: 20 }}>
                        {categories
                            .filter((cat) => cat.type === newCategoryType)
                            .map((category) => (
                                <View key={category.id} style={styles.categoryItem}>
                                    <Ionicons name={category.icon as any} size={24} color={category.color} style={styles.categoryIcon} />
                                    <View style={styles.categoryInfo}>
                                        <Text style={styles.categoryName}>{category.name}</Text>
                                        <Text style={styles.categoryType}>{category.type === "income" ? "Receita" : "Despesa"}</Text>
                                    </View>
                                    <TouchableOpacity
                                        style={styles.deleteButton}
                                        onPress={() => {
                                            Alert.alert("Excluir Categoria", `Tem certeza que deseja excluir "${category.name}"?`, [
                                                { text: "Cancelar", style: "cancel" },
                                                { text: "Excluir", style: "destructive", onPress: () => deleteCategory(category.id) },
                                            ])
                                        }}
                                    >
                                        <Ionicons name="trash-outline" size={20} color={colors.danger} />
                                    </TouchableOpacity>
                                </View>
                            ))}
                    </ScrollView>
                </View>
            </Modal>

            {/* Modal Contas */}
            <Modal isVisible={accountsModal} onBackdropPress={() => setAccountsModal(false)}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Gerenciar Contas</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setAccountsModal(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Nome da nova conta"
                        placeholderTextColor={colors.textSecondary}
                        value={newAccountName}
                        onChangeText={setNewAccountName}
                    />

                    <View style={styles.typeSelector}>
                        {["checking", "savings", "credit", "investment"].map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[styles.typeButton, newAccountType === type && styles.typeButtonActive]}
                                onPress={() => setNewAccountType(type as any)}
                            >
                                <Text style={[styles.typeButtonText, newAccountType === type && styles.typeButtonTextActive]}>
                                    {getAccountTypeLabel(type)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TouchableOpacity style={styles.button} onPress={handleAddAccount}>
                        <Text style={styles.buttonText}>Adicionar Conta</Text>
                    </TouchableOpacity>

                    <ScrollView style={{ maxHeight: 300, marginTop: 20 }}>
                        {accounts.map((account) => (
                            <View key={account.id} style={styles.categoryItem}>
                                <View
                                    style={{
                                        width: 24,
                                        height: 24,
                                        borderRadius: 12,
                                        backgroundColor: account.color,
                                        marginRight: 12,
                                    }}
                                />
                                <View style={styles.categoryInfo}>
                                    <Text style={styles.categoryName}>{account.name}</Text>
                                    <Text style={styles.categoryType}>
                                        {getAccountTypeLabel(account.type)} • {formatCurrency(account.balance)}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => {
                                        Alert.alert("Excluir Conta", `Tem certeza que deseja excluir "${account.name}"?`, [
                                            { text: "Cancelar", style: "cancel" },
                                            { text: "Excluir", style: "destructive", onPress: () => deleteAccount(account.id) },
                                        ])
                                    }}
                                >
                                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            </Modal>

            {/* Modal Estatísticas */}
            <Modal isVisible={statsModal} onBackdropPress={() => setStatsModal(false)}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Estatísticas Detalhadas</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setStatsModal(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView>
                        <View style={styles.statCard}>
                            <Ionicons name="receipt" size={32} color={colors.primary} style={styles.statIcon} />
                            <View style={styles.statInfo}>
                                <Text style={styles.statValue}>{stats.totalTransactions}</Text>
                                <Text style={styles.statLabel}>Total de Transações</Text>
                            </View>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="calendar" size={32} color={colors.success} style={styles.statIcon} />
                            <View style={styles.statInfo}>
                                <Text style={styles.statValue}>{stats.thisMonthTransactions}</Text>
                                <Text style={styles.statLabel}>Transações Este Mês</Text>
                            </View>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="trending-up" size={32} color={colors.warning} style={styles.statIcon} />
                            <View style={styles.statInfo}>
                                <Text style={styles.statValue}>{formatCurrency(stats.avgTransaction)}</Text>
                                <Text style={styles.statLabel}>Valor Médio por Transação</Text>
                            </View>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="pricetags" size={32} color={colors.secondary} style={styles.statIcon} />
                            <View style={styles.statInfo}>
                                <Text style={styles.statValue}>{stats.categoriesCount}</Text>
                                <Text style={styles.statLabel}>Categorias Cadastradas</Text>
                            </View>
                        </View>

                        <View style={styles.statCard}>
                            <Ionicons name="card" size={32} color={colors.danger} style={styles.statIcon} />
                            <View style={styles.statInfo}>
                                <Text style={styles.statValue}>{stats.accountsCount}</Text>
                                <Text style={styles.statLabel}>Contas Cadastradas</Text>
                            </View>
                        </View>
                    </ScrollView>
                </View>
            </Modal>

            {/* Modal Segurança */}
            <Modal isVisible={securityModal} onBackdropPress={() => setSecurityModal(false)}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Configurações de Segurança</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setSecurityModal(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="key" size={24} color={colors.primary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Alterar Senha</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="shield-checkmark" size={24} color={colors.success} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Verificação em Duas Etapas</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="time" size={24} color={colors.warning} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Histórico de Login</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="lock-closed" size={24} color={colors.danger} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Bloquear App</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Modal Configurações */}
            <Modal isVisible={settingsModal} onBackdropPress={() => setSettingsModal(false)}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Configurações Avançadas</Text>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setSettingsModal(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="globe" size={24} color={colors.primary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Idioma: Português (BR)</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="cash" size={24} color={colors.success} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Moeda: Real (BRL)</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="calendar" size={24} color={colors.warning} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Formato de Data: DD/MM/AAAA</Text>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem}>
                        <Ionicons name="sync" size={24} color={colors.secondary} style={styles.menuItemIcon} />
                        <Text style={styles.menuItemText}>Sincronização Automática</Text>
                        <Switch
                            value={settings.autoBackup}
                            onValueChange={(value) => updateSettings({ autoBackup: value })}
                            trackColor={{ false: colors.border, true: colors.primary }}
                            thumbColor={colors.text}
                            style={styles.switchContainer}
                        />
                    </TouchableOpacity>
                </View>
            </Modal>
        </SafeAreaView>
    )
}
