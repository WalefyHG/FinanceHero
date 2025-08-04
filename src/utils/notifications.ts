import { Platform } from "react-native"

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === "web") {
    console.log("Notifications not supported on web")
    return
  }

  try {
    const [Device, Notifications] = await Promise.all([import("expo-device"), import("expo-notifications")])

    if (!Device.default.isDevice) {
      return
    }

    // Configurar como as notificações devem ser tratadas quando recebidas
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    })

    const { status: existingStatus } = await Notifications.getPermissionsAsync()
    let finalStatus = existingStatus

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync()
      finalStatus = status
    }

    if (finalStatus !== "granted") {
      console.log("Permissão de notificação negada")
      return
    }
  } catch (error) {
    console.log("Error registering for notifications:", error)
  }
}

export async function scheduleDailyReminder() {
  if (Platform.OS === "web") {
    return
  }

  try {
    const Notifications = await import("expo-notifications")

    // Cancelar notificações existentes
    await Notifications.cancelAllScheduledNotificationsAsync()

    // Agendar lembrete diário às 20:00
    await Notifications.scheduleNotificationAsync({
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

export async function scheduleWeeklyReport() {
  if (Platform.OS === "web") {
    return
  }

  try {
    const Notifications = await import("expo-notifications")

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "📊 Relatório Semanal",
        body: "Confira como foram suas finanças esta semana!",
        sound: true,
      },
      trigger: {
        weekday: 1, // Segunda-feira
        hour: 9,
        minute: 0,
        repeats: true,
      },
    })
  } catch (error) {
    console.log("Error scheduling weekly report:", error)
  }
}

export async function scheduleGoalReminder(goalName: string, progress: number) {
  if (Platform.OS === "web") {
    return
  }

  if (progress > 80) {
    try {
      const Notifications = await import("expo-notifications")

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "⚠️ Meta Quase Atingida",
          body: `Você já gastou ${progress.toFixed(0)}% da sua meta "${goalName}". Cuidado!`,
          sound: true,
        },
        trigger: null, // Imediato
      })
    } catch (error) {
      console.log("Error scheduling goal reminder:", error)
    }
  }
}
