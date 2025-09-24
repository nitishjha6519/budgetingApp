"use client";

import { Card } from "@/components/ui/card";
import { TrendingUp, CreditCard, IndianRupee } from "lucide-react";
import type { Transaction } from "@/lib/db";

interface SimpleKpiCardsProps {
  transactions: Transaction[];
}

const formatINR = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

export function SimpleKpiCards({ transactions }: SimpleKpiCardsProps) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentMonthTransactions = transactions.filter(
    (t) => t.month === currentMonth
  );

  const totalSpent = currentMonthTransactions.reduce(
    (sum, t) => sum + t.amount,
    0
  );
  const cardSpending = currentMonthTransactions
    .filter(
      (t) =>
        t.paymentMethod.toLowerCase().includes("card") ||
        t.paymentMethod.toLowerCase().includes("upi") ||
        t.paymentMethod.toLowerCase().includes("credit") ||
        t.paymentMethod.toLowerCase().includes("debit")
    )
    .reduce((sum, t) => sum + t.amount, 0);
  const cashSpending = totalSpent - cardSpending;

  return (
    <div className="grid grid-cols-3 gap-2 md:gap-6 mb-6">
      {/* Total Spent */}
      <Card className="p-2 sm:p-3 md:p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-1 md:mb-2">
          <h3 className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-600">
            Total Spent
          </h3>
          <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
        </div>
        <div className="text-base sm:text-lg md:text-2xl font-bold text-gray-900">
          {formatINR(totalSpent)}
        </div>
        <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 mt-1">
          This month
        </p>
      </Card>

      {/* Card Spending */}
      <Card className="p-2 sm:p-3 md:p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-1 md:mb-2">
          <h3 className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-600">
            Card Spending
          </h3>
          <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
        </div>
        <div className="text-base sm:text-lg md:text-2xl font-bold text-gray-900">
          {formatINR(cardSpending)}
        </div>
        <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 mt-1">
          {
            currentMonthTransactions.filter(
              (t) =>
                t.paymentMethod.toLowerCase().includes("card") ||
                t.paymentMethod.toLowerCase().includes("upi") ||
                t.paymentMethod.toLowerCase().includes("credit") ||
                t.paymentMethod.toLowerCase().includes("debit")
            ).length
          }{" "}
          cards active
        </p>
      </Card>

      {/* Cash Spending */}
      <Card className="p-2 sm:p-3 md:p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-1 md:mb-2">
          <h3 className="text-[10px] sm:text-xs md:text-sm font-medium text-gray-600">
            Cash Spending
          </h3>
          <IndianRupee className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
        </div>
        <div className="text-base sm:text-lg md:text-2xl font-bold text-gray-900">
          {formatINR(cashSpending)}
        </div>
        <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 mt-1">
          Cash transactions
        </p>
      </Card>
    </div>
  );
}
