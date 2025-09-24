"use client";

import { useState, useEffect } from "react";
import { SimpleHeader } from "@/components/simple-header";
import { SimpleKpiCards } from "@/components/simple-kpi-cards";
import { SimpleTransactionList } from "@/components/simple-transaction-list";
import { SimpleTransactionForm } from "@/components/simple-transaction-form";
import { TransactionFilters } from "@/components/transaction-filters";
import { ExcelImportExport } from "@/components/excel-import-export";
import { ConfirmationModal } from "@/components/confirmation-modal";
import {
  useTransactions,
  useVendors,
  usePaymentMethods,
} from "@/hooks/use-budget-db";
import { getCurrentMonth, initializeDefaultData } from "@/lib/db";
import type { Transaction } from "@/lib/db";
import { useSearchParams } from "next/navigation";

export default function HomePage() {
  const [showForm, setShowForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    transactionId: number;
    vendor: string;
  } | null>(null);
  const [filters, setFilters] = useState({
    month: getCurrentMonth(),
    vendor: "",
    paymentMethod: "",
    dateRange: { start: "", end: "" },
  });

  const searchParams = useSearchParams();
  const { transactions, isLoading, addTransaction, deleteTransaction } =
    useTransactions(filters);
  const { vendors, addVendor } = useVendors();
  const { paymentMethods, addPaymentMethod } = usePaymentMethods();

  useEffect(() => {
    initializeDefaultData();

    if (searchParams.get("action") === "add") {
      setShowForm(true);
    }
  }, [searchParams]);

  const handleAddExpense = () => {
    setShowForm(true);
  };

  const handleFormSubmit = async (transactionData: Omit<Transaction, "id">) => {
    try {
      await addTransaction(transactionData);
      setShowForm(false);
    } catch (error) {
      console.error("Failed to save transaction:", error);
    }
  };

  const handleDelete = async (id: number) => {
    const transaction = transactions.find((t) => t.id === id);
    if (transaction) {
      setDeleteConfirm({
        isOpen: true,
        transactionId: id,
        vendor: transaction.vendor,
      });
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirm) {
      try {
        await deleteTransaction(deleteConfirm.transactionId);
        setDeleteConfirm(null);
      } catch (error) {
        console.error("Failed to delete transaction:", error);
      }
    }
  };

  const handleAddVendor = async (name: string) => {
    try {
      await addVendor(name);
    } catch (error) {
      console.error("Failed to add vendor:", error);
      throw error;
    }
  };

  const handleAddPaymentMethod = async (name: string) => {
    try {
      await addPaymentMethod(name);
    } catch (error) {
      console.error("Failed to add payment method:", error);
      throw error;
    }
  };

  const getFilterInfo = () => {
    const isFiltered =
      filters.vendor ||
      filters.paymentMethod ||
      filters.dateRange.start ||
      filters.dateRange.end ||
      filters.month !== getCurrentMonth();

    let description = "";
    if (filters.month !== getCurrentMonth()) {
      description += `Month: ${filters.month}`;
    }
    if (filters.vendor) {
      description += `${description ? ", " : ""}Vendor: ${filters.vendor}`;
    }
    if (filters.paymentMethod) {
      description += `${description ? ", " : ""}Payment: ${
        filters.paymentMethod
      }`;
    }
    if (filters.dateRange.start || filters.dateRange.end) {
      description += `${description ? ", " : ""}Date Range: ${
        filters.dateRange.start || "Start"
      } to ${filters.dateRange.end || "End"}`;
    }

    return { isFiltered, description: description || "Current month" };
  };

  const filterInfo = getFilterInfo();

  return (
    <div className="min-h-screen bg-background">
      <SimpleHeader onAddExpense={handleAddExpense} />

      <div className="pt-20">
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          <ExcelImportExport
            transactions={transactions}
            isFiltered={filterInfo.isFiltered}
            filterDescription={filterInfo.description}
          />

          <div className="flex justify-end">
            <TransactionFilters
              filters={filters}
              onFiltersChange={setFilters}
              vendors={vendors.map((v) => v.name)}
              paymentMethods={paymentMethods.map((p) => p.name)}
            />
          </div>

          <SimpleKpiCards transactions={transactions} />
          <SimpleTransactionList
            transactions={transactions}
            onDelete={handleDelete}
            isLoading={isLoading}
          />
        </div>

        <SimpleTransactionForm
          isOpen={showForm}
          onClose={() => setShowForm(false)}
          onSubmit={handleFormSubmit}
          vendors={vendors.map((v) => v.name)}
          paymentMethods={paymentMethods.map((p) => p.name)}
          onAddVendor={handleAddVendor}
          onAddPaymentMethod={handleAddPaymentMethod}
        />

        <ConfirmationModal
          isOpen={deleteConfirm?.isOpen || false}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={confirmDelete}
          title="Delete Transaction"
          description={`Are you sure you want to delete the transaction from "${deleteConfirm?.vendor}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="destructive"
        />
      </div>
    </div>
  );
}
