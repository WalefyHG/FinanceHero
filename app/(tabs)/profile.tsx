"use client"

import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Alert, Switch } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useTheme } from "../../src/contexts/ThemeContext"
import { useAuth } from "../../src/contexts/AuthContext"
import { useNotification } from "../../src/contexts/NotificationContext"
import * as Haptics from "expo-haptics"

export default function ProfileScreen() {
    const { colors, toggleTheme, isDark } = useTheme()
    const { user, logout, enableBiometric, disableBiometric, isBiometricAvailable } = useAuth()
    const { hasPermission, requestPermission } = useNotification()

    const handleLogout = () => {
        Alert.alert("Sair", "Tem certeza que deseja sair da sua conta?", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Sair",
                style: "destructive",
                onPress: () => {
                    logout()
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                },
            },
        ])
    }

    const handleToggleTheme = () => {
        toggleTheme()
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }

    const handleBiometricToggle = async () => {
        if (user?.biometricEnabled) {
            await disableBiometric()
            Alert.alert("Sucesso", "Autenticação biométrica desativada")
        } else {
            const success = await enableBiometric()
            if (success) {
                Alert.alert("Sucesso", "Autenticação biométrica ativada")
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            } else {
                Alert.alert("Erro", "Não foi possível ativar a autenticação biométrica")
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            }
        }
    }

    const handleNotificationToggle = async () => {
        if (!hasPermission) {
            const granted = await requestPermission()
            if (granted) {
                Alert.alert("Sucesso", "Notificações ativadas!")
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            } else {
                Alert.alert("Erro", "Permissão de notificação negada")
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            }
        }
    }

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
        },
        header: {
            padding: 20,
            paddingTop: 60,
            alignItems: "center",
        },
        avatar: {
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
        },
        avatarText: {
            color: "white",
            fontSize: 32,
            fontWeight: "bold",
        },
        userName: {
            fontSize: 24,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 4,
        },
        userEmail: {
            fontSize: 16,
            color: colors.textSecondary,
        },
        menuContainer: {
            padding: 20,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: "bold",
            color: colors.text,
            marginBottom: 16,
            marginTop: 8,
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
        },
        menuIcon: {
            marginRight: 16,
        },
        menuText: {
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
            backgroundColor: colors.danger,
            margin: 20,
            padding: 16,
            borderRadius: 12,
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
    })

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={styles.userName}>{user?.name}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
            </View>

            <View style={styles.menuContainer}>
                <Text style={styles.sectionTitle}>Aparência</Text>
                <TouchableOpacity style={styles.menuItem} onPress={handleToggleTheme}>
                    <Ionicons name={isDark ? "sunny" : "moon"} size={24} color={colors.primary} style={styles.menuIcon} />
                    <Text style={styles.menuText}>Tema {isDark ? "Claro" : "Escuro"}</Text>
                    <Switch
                        value={isDark}
                        onValueChange={handleToggleTheme}
                        trackColor={{ false: colors.border, true: colors.primary }}
                        thumbColor={colors.text}
                        style={styles.switchContainer}
                    />
                </TouchableOpacity>

                <Text style={styles.sectionTitle}>Segurança</Text>
                {isBiometricAvailable && (
                    <TouchableOpacity style={styles.menuItem} onPress={handleBiometricToggle}>
                        <Ionicons name="finger-print" size={24} color={colors.primary} style={styles.menuIcon} />
                        <Text style={styles.menuText}>Autenticação Biométrica</Text>
                        <Switch
                            value={user?.biometricEnabled || false}
                            onValueChange={handleBiometricToggle}
                            trackColor={{ false: colors.border, true: colors.primary }}
                            thumbColor={colors.text}
                            style={styles.switchContainer}
                        />
                    </TouchableOpacity>
                )}

                <Text style={styles.sectionTitle}>Notificações</Text>
                <TouchableOpacity style={styles.menuItem} onPress={handleNotificationToggle}>
                    <Ionicons name="notifications-outline" size={24} color={colors.primary} style={styles.menuIcon} />
                    <Text style={styles.menuText}>Lembretes Financeiros</Text>
                    <Switch
                        value={hasPermission}
                        onValueChange={handleNotificationToggle}
                        trackColor={{ false: colors.border, true: colors.primary }}
                        thumbColor={colors.text}
                        style={styles.switchContainer}
                    />
                </TouchableOpacity>

                <Text style={styles.sectionTitle}>Suporte</Text>
                <TouchableOpacity style={styles.menuItem}>
                    <Ionicons name="help-circle-outline" size={24} color={colors.primary} style={styles.menuIcon} />
                    <Text style={styles.menuText}>Central de Ajuda</Text>
                    <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <Ionicons name="information-circle-outline" size={24} color={colors.primary} style={styles.menuIcon} />
                    <Text style={styles.menuText}>Sobre o App</Text>
                    <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={styles.menuArrow} />
                </TouchableOpacity>
            </View>

            <Text style={styles.versionText}>Versão 1.0.0</Text>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={24} color="white" />
                <Text style={styles.logoutText}>Sair da Conta</Text>
            </TouchableOpacity>
        </SafeAreaView>
    )
}
