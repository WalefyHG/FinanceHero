"use client"

import { useState } from "react"
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from "react-native"
import { Link } from "expo-router"
import { useTheme } from "../../src/contexts/ThemeContext"
import { useAuth } from "../../src/contexts/AuthContext"
import * as Haptics from "expo-haptics"

export default function RegisterScreen() {
    const { colors } = useTheme()
    const { register } = useAuth()
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [loading, setLoading] = useState(false)

    const handleRegister = async () => {
        if (!name || !email || !password || !confirmPassword) {
            Alert.alert("Erro", "Preencha todos os campos")
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            return
        }

        if (password !== confirmPassword) {
            Alert.alert("Erro", "As senhas não coincidem")
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            return
        }

        if (password.length < 6) {
            Alert.alert("Erro", "A senha deve ter pelo menos 6 caracteres")
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            return
        }

        setLoading(true)
        const success = await register(name, email, password)
        setLoading(false)

        if (!success) {
            Alert.alert("Erro", "Falha ao criar conta")
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        }
    }

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
            justifyContent: "center",
            padding: 20,
        },
        title: {
            fontSize: 32,
            fontWeight: "bold",
            color: colors.text,
            textAlign: "center",
            marginBottom: 10,
        },
        subtitle: {
            fontSize: 16,
            color: colors.textSecondary,
            textAlign: "center",
            marginBottom: 40,
        },
        input: {
            backgroundColor: colors.surface,
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
            color: colors.text,
            fontSize: 16,
            borderWidth: 1,
            borderColor: colors.border,
        },
        button: {
            backgroundColor: colors.primary,
            borderRadius: 12,
            padding: 16,
            alignItems: "center",
            marginBottom: 16,
        },
        buttonText: {
            color: "white",
            fontSize: 16,
            fontWeight: "bold",
        },
        linkContainer: {
            alignItems: "center",
            padding: 16,
        },
        linkText: {
            color: colors.primary,
            fontSize: 16,
        },
    })

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <View>
                <Text style={styles.title}>Criar Conta</Text>
                <Text style={styles.subtitle}>Cadastre-se para começar</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Nome completo"
                    placeholderTextColor={colors.textSecondary}
                    value={name}
                    onChangeText={setName}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor={colors.textSecondary}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Senha"
                    placeholderTextColor={colors.textSecondary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TextInput
                    style={styles.input}
                    placeholder="Confirmar senha"
                    placeholderTextColor={colors.textSecondary}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                />

                <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
                    <Text style={styles.buttonText}>{loading ? "Criando conta..." : "Criar Conta"}</Text>
                </TouchableOpacity>

                <View style={styles.linkContainer}>
                    <Link href="/(auth)/login" asChild>
                        <TouchableOpacity>
                            <Text style={styles.linkText}>Já tem conta? Faça login</Text>
                        </TouchableOpacity>
                    </Link>
                </View>
            </View>
        </KeyboardAvoidingView>
    )
}
