"use client"

import { useState, useEffect } from "react"
import { budgetDB, type Transaction, type SavedVendor, type SavedPaymentMethod } from "@/lib/db"

export function useBudgetDB() {
  const [isInitialized, setIsInitialized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initDB = async () => {
      try {
        await budgetDB.init()
        setIsInitialized(true)
      } catch (error) {
        console.error("Failed to initialize database:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initDB()
  }, [])

  return { isInitialized, isLoading }
}

export function useTransactions(filters?: {
  month?: string
  date?: string
  vendor?: string
  paymentMethod?: string
  dateRange?: { start: string; end: string }
}) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { isInitialized } = useBudgetDB()

  const loadTransactions = async () => {
    if (!isInitialized) return

    try {
      setIsLoading(true)
      let data = await budgetDB.getTransactions()

      // Apply additional client-side filtering for date range
      if (filters) {
        if (filters.month) {
          data = data.filter((t) => t.month === filters.month)
        }
        if (filters.vendor) {
          data = data.filter((t) => t.vendor === filters.vendor)
        }
        if (filters.paymentMethod) {
          data = data.filter((t) => t.paymentMethod === filters.paymentMethod)
        }
        if (filters.dateRange?.start) {
          data = data.filter((t) => t.date >= filters.dateRange!.start)
        }
        if (filters.dateRange?.end) {
          data = data.filter((t) => t.date <= filters.dateRange!.end)
        }
      }

      setTransactions(data)
    } catch (error) {
      console.error("Failed to load transactions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadTransactions()
  }, [
    isInitialized,
    filters?.month,
    filters?.date,
    filters?.vendor,
    filters?.paymentMethod,
    filters?.dateRange?.start,
    filters?.dateRange?.end,
  ])

  const addTransaction = async (transaction: Omit<Transaction, "id">) => {
    try {
      await budgetDB.addTransaction(transaction)
      await loadTransactions()
    } catch (error) {
      console.error("Failed to add transaction:", error)
      throw error
    }
  }

  const updateTransaction = async (transaction: Transaction) => {
    try {
      await budgetDB.updateTransaction(transaction)
      await loadTransactions()
    } catch (error) {
      console.error("Failed to update transaction:", error)
      throw error
    }
  }

  const deleteTransaction = async (id: number) => {
    try {
      await budgetDB.deleteTransaction(id)
      await loadTransactions()
    } catch (error) {
      console.error("Failed to delete transaction:", error)
      throw error
    }
  }

  return {
    transactions,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    refreshTransactions: loadTransactions,
  }
}

export function useVendors() {
  const [vendors, setVendors] = useState<SavedVendor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { isInitialized } = useBudgetDB()

  const loadVendors = async () => {
    if (!isInitialized) return

    try {
      setIsLoading(true)
      const data = await budgetDB.getVendors()
      setVendors(data)
    } catch (error) {
      console.error("Failed to load vendors:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadVendors()
  }, [isInitialized])

  const addVendor = async (name: string) => {
    try {
      await budgetDB.addVendor(name)
      await loadVendors()
    } catch (error) {
      console.error("Failed to add vendor:", error)
      throw error
    }
  }

  return { vendors, isLoading, addVendor, refreshVendors: loadVendors }
}

export function usePaymentMethods() {
  const [paymentMethods, setPaymentMethods] = useState<SavedPaymentMethod[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { isInitialized } = useBudgetDB()

  const loadPaymentMethods = async () => {
    if (!isInitialized) return

    try {
      setIsLoading(true)
      const data = await budgetDB.getPaymentMethods()
      setPaymentMethods(data)
    } catch (error) {
      console.error("Failed to load payment methods:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadPaymentMethods()
  }, [isInitialized])

  const addPaymentMethod = async (name: string) => {
    try {
      await budgetDB.addPaymentMethod(name)
      await loadPaymentMethods()
    } catch (error) {
      console.error("Failed to add payment method:", error)
      throw error
    }
  }

  return { paymentMethods, isLoading, addPaymentMethod, refreshPaymentMethods: loadPaymentMethods }
}
