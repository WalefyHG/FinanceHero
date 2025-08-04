"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { Platform, Alert } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"

interface NotificationContextType {
    hasPermission: boolean
    requestPermission: () => Promise<boolean>
    scheduleReminder: (title: string, body: string, trigger: Date) => Promise<void>
    cancelAllNotifications: () => Promise<void>
    showPermissionDialog: () => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export const useNotification = () => {
    const context = useContext(NotificationContext)
    if (!context) {
        throw new Error("useNotification must be used within a NotificationProvider")
    }
    return context
}

interface NotificationProviderProps {
    children: ReactNode
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
    const [hasPermission, setHasPermission] = useState(false)

    useEffect(() => {
        loadPermissionStatus()
    }, [])

    const loadPermissionStatus = async () => {
        try {
            const savedPermission = await AsyncStorage.getItem("notification_permission")
            if (savedPermission) {
                setHasPermission(JSON.parse(savedPermission))
            }

            if (Platform.OS !== "web") {
                checkPermission()
            }
        } catch (error) {
            console.log("Error loading permission status:", error)
        }
    }

    const savePermissionStatus = async (status: boolean) => {
        try {
            await AsyncStorage.setItem("notification_permission", JSON.stringify(status))
            setHasPermission(status)
        } catch (error) {
            console.log("Error saving permission status:", error)
        }
    }

    const checkPermission = async () => {
        if (Platform.OS === "web") {
            return
        }

        try {
            const { getPermissionsAsync } = await import("expo-notifications")
            const { status } = await getPermissionsAsync()
            const granted = status === "granted"
            await savePermissionStatus(granted)
        } catch (error) {
            console.log("Notifications not available on this platform")
            await savePermissionStatus(false)
        }
    }

    const showPermissionDialog = () => {
        Alert.alert(
            "🔔 Ativar Lembretes",
            "Deseja receber lembretes para registrar suas transações diárias e acompanhar suas metas financeiras?",
            [
                {
                    text: "Não, obrigado",
                    style: "cancel",
                    onPress: () => savePermissionStatus(false),
                },
                {
                    text: "Sim, ativar",
                    onPress: requestPermission,
                },
            ],
        )
    }

    const requestPermission = async (): Promise<boolean> => {
        if (Platform.OS === "web") {
            Alert.alert("Aviso", "Notificações não são suportadas na versão web")
            return false
        }

        try {
            const [{ isDevice }, { getPermissionsAsync, requestPermissionsAsync }] = await Promise.all([
                import("expo-device"),
                import("expo-notifications"),
            ])

            if (!isDevice) {
                Alert.alert("Aviso", "Notificações só funcionam em dispositivos físicos")
                return false
            }

            const { status: existingStatus } = await getPermissionsAsync()
            let finalStatus = existingStatus

            if (existingStatus !== "granted") {
                const { status } = await requestPermissionsAsync()
                finalStatus = status
            }

            const granted = finalStatus === "granted"
            await savePermissionStatus(granted)

            if (granted) {
                Alert.alert("✅ Sucesso!", "Lembretes ativados com sucesso!")
                // Agendar lembrete diário
                scheduleDailyReminder()
            } else {
                Alert.alert("❌ Permissão Negada", "Você pode ativar as notificações nas configurações do dispositivo")
            }

            return granted
        } catch (error) {
            console.log("Error requesting notification permission:", error)
            Alert.alert("Erro", "Não foi possível solicitar permissão para notificações")
            return false
        }
    }

    const scheduleDailyReminder = async () => {
        if (!hasPermission || Platform.OS === "web") return

        try {
            const { scheduleNotificationAsync, cancelAllScheduledNotificationsAsync } = await import("expo-notifications")

            // Cancelar notificações existentes
            await cancelAllScheduledNotificationsAsync()

            // Agendar lembrete diário às 20:00
            await scheduleNotificationAsync({
                content: {
                    title: "💰 Lembrete Financeiro",
                    body: "Não esqueça de registrar suas transações do dia!",
                    sound: true,
                },
                trigger: {
                    hour: 20,
                    minute: 0,
                    repeats: true,
                },
            })
        } catch (error) {
            console.log("Error scheduling daily reminder:", error)
        }
    }

    const scheduleReminder = async (title: string, body: string, trigger: Date) => {
        if (!hasPermission || Platform.OS === "web") return

        try {
            const { scheduleNotificationAsync } = await import("expo-notifications")

            await scheduleNotificationAsync({
                content: {
                    title,
                    body,
                    sound: true,
                },
                trigger,
            })
        } catch (error) {
            console.log("Error scheduling notification:", error)
        }
    }

    const cancelAllNotifications = async () => {
        if (Platform.OS === "web") return

        try {
            const { cancelAllScheduledNotificationsAsync } = await import("expo-notifications")
            await cancelAllScheduledNotificationsAsync()
        } catch (error) {
            console.log("Error canceling notifications:", error)
        }
    }

    return (
        <NotificationContext.Provider
            value={{
                hasPermission,
                requestPermission,
                scheduleReminder,
                cancelAllNotifications,
                showPermissionDialog,
            }}
        >
            {children}
        </NotificationContext.Provider>
    )
}
