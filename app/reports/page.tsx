"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Calendar, CreditCard, Trash2, TrendingUp } from "lucide-react"
import { useTransactions } from "@/hooks/use-budget-db"
import { formatCurrency } from "@/lib/db"
import Link from "next/link"
import { format } from "date-fns"
import { ConfirmationModal } from "@/components/confirmation-modal"

export default function ReportsPage() {
  const currentDate = new Date()
  const currentMonthStart = format(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), "yyyy-MM-dd")
  const currentMonthEnd = format(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0), "yyyy-MM-dd")

  const [dateRange, setDateRange] = useState({
    start: currentMonthStart,
    end: currentMonthEnd,
  })
  const [selectedCard, setSelectedCard] = useState<string>("all")
  const [selectedVendor, setSelectedVendor] = useState<string>("all")
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; cardName: string } | null>(null)

  const { transactions } = useTransactions()

  // Filter transactions based on selected filters
  const filteredTransactions = transactions.filter((transaction) => {
    let matches = true

    if (dateRange.start && transaction.date < dateRange.start) matches = false
    if (dateRange.end && transaction.date > dateRange.end) matches = false
    if (selectedCard !== "all" && transaction.paymentMethod !== selectedCard) matches = false
    if (selectedVendor !== "all" && transaction.vendor !== selectedVendor) matches = false

    return matches
  })

  // Get unique payment methods and vendors
  const uniquePaymentMethods = [...new Set(transactions.map((t) => t.paymentMethod))]
  const uniqueVendors = [...new Set(transactions.map((t) => t.vendor))]

  const creditCardData = useMemo(() => {
    return uniquePaymentMethods
      .filter((method) => method !== "Cash") // Only show credit cards, not cash
      .map((method) => {
        const methodTransactions = filteredTransactions.filter((t) => t.paymentMethod === method)
        const total = methodTransactions.reduce((sum, t) => sum + t.amount, 0)
        const count = methodTransactions.length
        const avgPerTransaction = count > 0 ? total / count : 0

        // Generate color based on card name
        const getCardColor = (name: string) => {
          const colors = [
            { bg: "bg-blue-500", icon: "bg-blue-600" },
            { bg: "bg-purple-500", icon: "bg-purple-600" },
            { bg: "bg-green-500", icon: "bg-green-600" },
            { bg: "bg-orange-500", icon: "bg-orange-600" },
            { bg: "bg-red-500", icon: "bg-red-600" },
            { bg: "bg-indigo-500", icon: "bg-indigo-600" },
          ]
          const index = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
          return colors[index]
        }

        return {
          method,
          total,
          count,
          avgPerTransaction,
          color: getCardColor(method),
          addedDate: "23/09/2025", // Mock date as shown in design
        }
      })
      .sort((a, b) => b.total - a.total)
  }, [filteredTransactions]) // Removed uniquePaymentMethods from dependencies

  const clearFilters = () => {
    setDateRange({ start: currentMonthStart, end: currentMonthEnd })
    setSelectedCard("all")
    setSelectedVendor("all")
  }

  const handleDeleteCard = (cardName: string) => {
    setDeleteConfirm({ isOpen: true, cardName })
  }

  const confirmDeleteCard = () => {
    if (deleteConfirm) {
      // Here you would implement the actual delete logic
      console.log(`Deleting card: ${deleteConfirm.cardName}`)
      setDeleteConfirm(null)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Reports & Analytics</h1>
              <p className="text-muted-foreground">View your expenses by payment method and vendor</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange((prev) => ({ ...prev, start: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange((prev) => ({ ...prev, end: e.target.value }))}
                />
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select value={selectedCard} onValueChange={setSelectedCard}>
                  <SelectTrigger>
                    <SelectValue placeholder="All payment methods" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All payment methods</SelectItem>
                    {uniquePaymentMethods.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Vendor</Label>
                <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                  <SelectTrigger>
                    <SelectValue placeholder="All vendors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All vendors</SelectItem>
                    {uniqueVendors.map((vendor) => (
                      <SelectItem key={vendor} value={vendor}>
                        {vendor}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={clearFilters} variant="outline" size="sm">
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        <div>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground">Your Credit Cards</h2>
            <p className="text-muted-foreground">Manage your credit cards and track spending</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {creditCardData.map(({ method, total, count, avgPerTransaction, color, addedDate }) => (
              <Card key={method} className="relative overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl ${color.icon} flex items-center justify-center`}>
                        <CreditCard className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{method}</h3>
                        <p className="text-sm text-muted-foreground">Added {addedDate}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCard(method)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">This Month</span>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <span className="font-bold text-xl">{formatCurrency(total)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Transactions</span>
                      <span className="font-bold text-xl">{count}</span>
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">
                        Avg per transaction: {formatCurrency(avgPerTransaction)}
                      </div>
                      <div className={`h-2 ${color.bg} rounded-full`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {creditCardData.length === 0 && (
              <div className="col-span-full text-center py-12">
                <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium text-lg mb-2">No Credit Cards Found</h3>
                <p className="text-muted-foreground">
                  Add some transactions with credit card payments to see them here.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Vendor-wise Expenditure Section */}
        <div>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground">Vendor-wise Expenditure</h2>
            <p className="text-muted-foreground">Track your spending by vendor</p>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {uniqueVendors
                  .map((vendor) => {
                    const vendorTransactions = filteredTransactions.filter((t) => t.vendor === vendor)
                    const total = vendorTransactions.reduce((sum, t) => sum + t.amount, 0)
                    const count = vendorTransactions.length
                    const percentage =
                      filteredTransactions.length > 0
                        ? (total / filteredTransactions.reduce((sum, t) => sum + t.amount, 0)) * 100
                        : 0

                    if (count === 0) return null

                    return (
                      <div key={vendor} className="flex items-center justify-between p-4 rounded-lg border">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-medium">{vendor}</h3>
                            <span className="font-bold">{formatCurrency(total)}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>
                              {count} transaction{count !== 1 ? "s" : ""}
                            </span>
                            <span>{percentage.toFixed(1)}% of total</span>
                          </div>
                          <div className="mt-2 w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })
                  .filter(Boolean)}

                {uniqueVendors.filter((vendor) => filteredTransactions.filter((t) => t.vendor === vendor).length > 0)
                  .length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No vendor data available for the selected period.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteConfirm?.isOpen || false}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDeleteCard}
        title="Delete Credit Card"
        description={`Are you sure you want to delete "${deleteConfirm?.cardName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  )
}
