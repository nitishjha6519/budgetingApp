"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Trash2, CreditCard, DollarSign } from "lucide-react"
import type { Transaction } from "@/lib/db"
import { formatCurrency } from "@/lib/db"
import { format } from "date-fns"

interface SimpleTransactionListProps {
  transactions: Transaction[]
  onDelete: (id: number) => void
  isLoading?: boolean
}

export function SimpleTransactionList({ transactions, onDelete, isLoading = false }: SimpleTransactionListProps) {
  const getPaymentIcon = (method: string) => {
    if (method.toLowerCase().includes("cash")) {
      return (
        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
          <DollarSign className="h-4 w-4 text-green-600" />
        </div>
      )
    }
    return (
      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
        <CreditCard className="h-4 w-4 text-blue-600" />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Recent Expenses</h2>
            <p className="text-sm text-muted-foreground">Your latest transactions</p>
          </div>
        </div>

        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div>
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Recent Expenses</h2>
          <p className="text-sm text-muted-foreground">
            {transactions.length > 0 ? `${transactions.length} transactions found` : "Your latest transactions"}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {transactions.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No expenses recorded yet.</p>
            <p className="text-sm text-muted-foreground mt-1">Click "Add Expense" to get started.</p>
          </Card>
        ) : (
          transactions.map((transaction) => (
            <Card key={transaction.id} className="p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getPaymentIcon(transaction.paymentMethod)}
                  <div>
                    <h3 className="font-medium">{transaction.vendor}</h3>
                    <p className="text-sm text-muted-foreground">
                      {transaction.paymentMethod} • {format(new Date(transaction.date), "dd/MM/yyyy")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold">{formatCurrency(transaction.amount)}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => transaction.id && onDelete(transaction.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
