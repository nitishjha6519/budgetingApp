import * as XLSX from "xlsx"
import type { Transaction, SavedVendor, SavedPaymentMethod } from "./db"

export interface ExcelExportData {
  transactions: Transaction[]
  vendors: SavedVendor[]
  paymentMethods: SavedPaymentMethod[]
}

const formatINR = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount)
}

export const exportToExcel = (data: ExcelExportData, filename = "budget-data") => {
  try {
    console.log("[v0] Starting Excel export with data:", data)

    // Create a new workbook
    const workbook = XLSX.utils.book_new()

    const transactionsForExcel = data.transactions.map((transaction) => ({
      "Transaction ID": transaction.id || "",
      Amount: formatINR(transaction.amount), // Formatted as INR currency
      "Amount (Number)": transaction.amount, // Keep numeric value for calculations
      Date: transaction.date,
      Month: transaction.month,
      Vendor: transaction.vendor,
      "Payment Method": transaction.paymentMethod,
      Notes: transaction.notes || "",
      "Created At": transaction.createdAt,
    }))

    // Prepare vendors data for Excel
    const vendorsForExcel = data.vendors.map((vendor) => ({
      "Vendor ID": vendor.id || "",
      "Vendor Name": vendor.name,
      "Created At": vendor.createdAt,
    }))

    // Prepare payment methods data for Excel
    const paymentMethodsForExcel = data.paymentMethods.map((method) => ({
      "Payment Method ID": method.id || "",
      "Payment Method Name": method.name,
      "Created At": method.createdAt,
    }))

    console.log("[v0] Creating worksheets...")

    // Create worksheets
    const transactionsWS = XLSX.utils.json_to_sheet(transactionsForExcel)
    const vendorsWS = XLSX.utils.json_to_sheet(vendorsForExcel)
    const paymentMethodsWS = XLSX.utils.json_to_sheet(paymentMethodsForExcel)

    // Add worksheets to workbook
    XLSX.utils.book_append_sheet(workbook, transactionsWS, "Transactions")
    XLSX.utils.book_append_sheet(workbook, vendorsWS, "Vendors")
    XLSX.utils.book_append_sheet(workbook, paymentMethodsWS, "Payment Methods")

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split("T")[0]
    const finalFilename = `${filename}-${timestamp}.xlsx`

    console.log("[v0] Writing file:", finalFilename)

    // Generate binary data
    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" })

    // Create blob and download
    const blob = new Blob([wbout], { type: "application/octet-stream" })
    const url = URL.createObjectURL(blob)

    // Create download link and trigger download
    const link = document.createElement("a")
    link.href = url
    link.download = finalFilename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // Clean up object URL
    URL.revokeObjectURL(url)

    console.log("[v0] Excel export completed successfully")
  } catch (error) {
    console.error("[v0] Excel export failed:", error)
    throw error
  }
}

export const importFromExcel = (file: File): Promise<ExcelExportData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        console.log("[v0] Starting Excel import...")

        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: "array" })

        // Initialize result data
        const result: ExcelExportData = {
          transactions: [],
          vendors: [],
          paymentMethods: [],
        }

        // Parse Transactions sheet
        if (workbook.SheetNames.includes("Transactions")) {
          const transactionsWS = workbook.Sheets["Transactions"]
          const transactionsData = XLSX.utils.sheet_to_json(transactionsWS) as any[]

          result.transactions = transactionsData.map((row) => {
            let amount = 0
            if (row["Amount (Number)"]) {
              amount = Number.parseFloat(row["Amount (Number)"]) || 0
            } else if (row["Amount (INR)"]) {
              amount = Number.parseFloat(row["Amount (INR)"]) || 0
            } else if (row["Amount"]) {
              // Try to parse formatted currency
              const amountStr = String(row["Amount"]).replace(/[₹,\s]/g, "")
              amount = Number.parseFloat(amountStr) || 0
            }

            return {
              amount,
              date: row["Date"] || "",
              month: row["Month"] || "",
              vendor: row["Vendor"] || "",
              paymentMethod: row["Payment Method"] || "",
              notes: row["Notes"] || "",
              createdAt: row["Created At"] || new Date().toISOString(),
            }
          })
        }

        // Parse Vendors sheet
        if (workbook.SheetNames.includes("Vendors")) {
          const vendorsWS = workbook.Sheets["Vendors"]
          const vendorsData = XLSX.utils.sheet_to_json(vendorsWS) as any[]

          result.vendors = vendorsData.map((row) => ({
            name: row["Vendor Name"] || "",
            createdAt: row["Created At"] || new Date().toISOString(),
          }))
        }

        // Parse Payment Methods sheet
        if (workbook.SheetNames.includes("Payment Methods")) {
          const paymentMethodsWS = workbook.Sheets["Payment Methods"]
          const paymentMethodsData = XLSX.utils.sheet_to_json(paymentMethodsWS) as any[]

          result.paymentMethods = paymentMethodsData.map((row) => ({
            name: row["Payment Method Name"] || "",
            createdAt: row["Created At"] || new Date().toISOString(),
          }))
        }

        console.log("[v0] Excel import completed:", result)
        resolve(result)
      } catch (error) {
        console.error("[v0] Excel import failed:", error)
        reject(new Error("Failed to parse Excel file: " + (error as Error).message))
      }
    }

    reader.onerror = () => {
      reject(new Error("Failed to read file"))
    }

    reader.readAsArrayBuffer(file)
  })
}
