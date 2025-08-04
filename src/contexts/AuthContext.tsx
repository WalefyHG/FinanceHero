"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import * as LocalAuthentication from "expo-local-authentication"
import { Platform } from "react-native"

interface User {
    id: string
    name: string
    email: string
    avatar?: string
    biometricEnabled: boolean
    createdAt: string
    lastLogin: string
    preferences: UserPreferences
}

interface UserPreferences {
    theme: "light" | "dark" | "auto"
    currency: string
    language: string
    notifications: boolean
}

interface AuthSession {
    user: User
    token: string
    expiresAt: string
    refreshToken: string
}

interface AuthContextType {
    user: User | null
    session: AuthSession | null
    login: (email: string, password: string) => Promise<boolean>
    register: (name: string, email: string, password: string) => Promise<boolean>
    logout: () => void
    loading: boolean
    biometricLogin: () => Promise<boolean>
    enableBiometric: () => Promise<boolean>
    disableBiometric: () => Promise<void>
    isBiometricAvailable: boolean
    updateProfile: (updates: Partial<User>) => Promise<boolean>
    refreshSession: () => Promise<boolean>
    isSessionValid: () => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }
    return context
}

interface AuthProviderProps {
    children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null)
    const [session, setSession] = useState<AuthSession | null>(null)
    const [loading, setLoading] = useState(true)
    const [isBiometricAvailable, setIsBiometricAvailable] = useState(false)

    useEffect(() => {
        loadSession()
        checkBiometricAvailability()
    }, [])

    const checkBiometricAvailability = async () => {
        if (Platform.OS === "web") {
            setIsBiometricAvailable(false)
            return
        }

        try {
            const compatible = await LocalAuthentication.hasHardwareAsync()
            const enrolled = await LocalAuthentication.isEnrolledAsync()
            setIsBiometricAvailable(compatible && enrolled)
        } catch (error) {
            console.error("Error checking biometric availability:", error)
            setIsBiometricAvailable(false)
        }
    }

    const loadSession = async () => {
        try {
            const [sessionData, userData] = await Promise.all([
                AsyncStorage.getItem("auth_session"),
                AsyncStorage.getItem("auth_user"),
            ])

            if (sessionData && userData) {
                const parsedSession: AuthSession = JSON.parse(sessionData)
                const parsedUser: User = JSON.parse(userData)

                // Verificar se a sessão ainda é válida
                if (new Date(parsedSession.expiresAt) > new Date()) {
                    setSession(parsedSession)
                    setUser(parsedUser)
                } else {
                    // Tentar renovar a sessão
                    await refreshSession()
                }
            }
        } catch (error) {
            console.error("Error loading session:", error)
        } finally {
            setLoading(false)
        }
    }

    const saveSession = async (sessionData: AuthSession, userData: User) => {
        try {
            await Promise.all([
                AsyncStorage.setItem("auth_session", JSON.stringify(sessionData)),
                AsyncStorage.setItem("auth_user", JSON.stringify(userData)),
            ])
            setSession(sessionData)
            setUser(userData)
        } catch (error) {
            console.error("Error saving session:", error)
        }
    }

    const createSession = (userData: User): AuthSession => {
        const now = new Date()
        const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 dias
        const refreshExpiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 dias

        return {
            user: userData,
            token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            expiresAt: expiresAt.toISOString(),
            refreshToken: `refresh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        }
    }

    const login = async (email: string, password: string): Promise<boolean> => {
        try {
            // Simulação de login - em produção, fazer chamada para API
            if (email && password.length >= 6) {
                const userData: User = {
                    id: Date.now().toString(),
                    name: email.split("@")[0],
                    email: email,
                    biometricEnabled: false,
                    createdAt: new Date().toISOString(),
                    lastLogin: new Date().toISOString(),
                    preferences: {
                        theme: "dark",
                        currency: "BRL",
                        language: "pt-BR",
                        notifications: true,
                    },
                }

                const sessionData = createSession(userData)
                await saveSession(sessionData, userData)
                await AsyncStorage.setItem("auth_credentials", JSON.stringify({ email, password }))

                return true
            }
            return false
        } catch (error) {
            console.error("Login error:", error)
            return false
        }
    }

    const register = async (name: string, email: string, password: string): Promise<boolean> => {
        try {
            if (name && email && password.length >= 6) {
                const userData: User = {
                    id: Date.now().toString(),
                    name: name,
                    email: email,
                    biometricEnabled: false,
                    createdAt: new Date().toISOString(),
                    lastLogin: new Date().toISOString(),
                    preferences: {
                        theme: "dark",
                        currency: "BRL",
                        language: "pt-BR",
                        notifications: true,
                    },
                }

                const sessionData = createSession(userData)
                await saveSession(sessionData, userData)
                await AsyncStorage.setItem("auth_credentials", JSON.stringify({ email, password }))

                return true
            }
            return false
        } catch (error) {
            console.error("Register error:", error)
            return false
        }
    }

    const biometricLogin = async (): Promise<boolean> => {
        if (Platform.OS === "web") return false

        try {
            if (!isBiometricAvailable || !user?.biometricEnabled) {
                return false
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: "Autentique-se para acessar suas finanças",
                cancelLabel: "Cancelar",
                fallbackLabel: "Usar senha",
            })

            if (result.success && user) {
                // Atualizar último login
                const updatedUser = { ...user, lastLogin: new Date().toISOString() }
                const newSession = createSession(updatedUser)
                await saveSession(newSession, updatedUser)
                return true
            }

            return false
        } catch (error) {
            console.error("Biometric login error:", error)
            return false
        }
    }

    const enableBiometric = async (): Promise<boolean> => {
        if (Platform.OS === "web") return false

        try {
            if (!isBiometricAvailable) {
                return false
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: "Confirme sua identidade para ativar a autenticação biométrica",
                cancelLabel: "Cancelar",
            })

            if (result.success && user) {
                const updatedUser = { ...user, biometricEnabled: true }
                const newSession = createSession(updatedUser)
                await saveSession(newSession, updatedUser)
                return true
            }

            return false
        } catch (error) {
            console.error("Enable biometric error:", error)
            return false
        }
    }

    const disableBiometric = async () => {
        try {
            if (user) {
                const updatedUser = { ...user, biometricEnabled: false }
                const newSession = createSession(updatedUser)
                await saveSession(newSession, updatedUser)
            }
        } catch (error) {
            console.error("Disable biometric error:", error)
        }
    }

    const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
        try {
            if (user) {
                const updatedUser = { ...user, ...updates }
                const newSession = createSession(updatedUser)
                await saveSession(newSession, updatedUser)
                return true
            }
            return false
        } catch (error) {
            console.error("Update profile error:", error)
            return false
        }
    }

    const refreshSession = async (): Promise<boolean> => {
        try {
            if (session && user) {
                const newSession = createSession(user)
                await saveSession(newSession, user)
                return true
            }
            return false
        } catch (error) {
            console.error("Refresh session error:", error)
            return false
        }
    }

    const isSessionValid = (): boolean => {
        if (!session) return false
        return new Date(session.expiresAt) > new Date()
    }

    const logout = async () => {
        try {
            await AsyncStorage.multiRemove(["auth_session", "auth_user", "auth_credentials"])
            setUser(null)
            setSession(null)
        } catch (error) {
            console.error("Logout error:", error)
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                session,
                login,
                register,
                logout,
                loading,
                biometricLogin,
                enableBiometric,
                disableBiometric,
                isBiometricAvailable,
                updateProfile,
                refreshSession,
                isSessionValid,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
