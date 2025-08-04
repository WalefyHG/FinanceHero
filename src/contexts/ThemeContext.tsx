"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"

interface ThemeColors {
    primary: string
    secondary: string
    background: string
    surface: string
    text: string
    textSecondary: string
    success: string
    danger: string
    warning: string
    card: string
    border: string
}

interface ThemeContextType {
    colors: ThemeColors
    isDark: boolean
    toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const useTheme = () => {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider")
    }
    return context
}

interface ThemeProviderProps {
    children: ReactNode
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    const [isDark, setIsDark] = useState(true)

    useEffect(() => {
        loadTheme()
    }, [])

    useEffect(() => {
        saveTheme()
    }, [isDark])

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem("theme")
            if (savedTheme) {
                setIsDark(JSON.parse(savedTheme))
            }
        } catch (error) {
            console.error("Error loading theme:", error)
        }
    }

    const saveTheme = async () => {
        try {
            await AsyncStorage.setItem("theme", JSON.stringify(isDark))
        } catch (error) {
            console.error("Error saving theme:", error)
        }
    }

    const toggleTheme = () => {
        setIsDark(!isDark)
    }

    const colors: ThemeColors = {
        primary: "#8B5CF6", // Purple-500
        secondary: "#A855F7", // Purple-400
        background: isDark ? "#000000" : "#FFFFFF",
        surface: isDark ? "#1A1A1A" : "#F5F5F5",
        text: isDark ? "#FFFFFF" : "#000000",
        textSecondary: isDark ? "#A1A1AA" : "#71717A",
        success: "#10B981",
        danger: "#EF4444",
        warning: "#F59E0B",
        card: isDark ? "#2A2A2A" : "#FFFFFF",
        border: isDark ? "#404040" : "#E5E5E5",
    }

    return <ThemeContext.Provider value={{ colors, isDark, toggleTheme }}>{children}</ThemeContext.Provider>
}
