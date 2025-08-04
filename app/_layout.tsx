"use client"

import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { ThemeProvider } from "../src/contexts/ThemeContext"
import { AuthProvider } from "../src/contexts/AuthContext"
import { FinanceProvider } from "../src/contexts/FinanceContext"
import { NotificationProvider } from "../src/contexts/NotificationContext"
import { useEffect } from "react"
import { Platform } from "react-native"

export default function RootLayout() {
  useEffect(() => {
    // Configurar notificações apenas em plataformas nativas
    if (Platform.OS !== "web") {
      import("../src/utils/notifications").then(({ registerForPushNotificationsAsync, scheduleDailyReminder }) => {
        registerForPushNotificationsAsync()
        scheduleDailyReminder()
      })
    }
  }, [])

  return (
    <ThemeProvider>
      <AuthProvider>
        <FinanceProvider>
          <NotificationProvider>
            <StatusBar style="light" backgroundColor="#000000" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(tabs)" />
            </Stack>
          </NotificationProvider>
        </FinanceProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
