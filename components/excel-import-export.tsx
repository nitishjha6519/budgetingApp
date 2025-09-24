"use client";

import type React from "react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmationModal } from "@/components/confirmation-modal";
import {
  Download,
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { budgetDB } from "@/lib/db";
import {
  exportToExcel,
  importFromExcel,
  type ExcelExportData,
} from "@/lib/excel-utils";
import type { Transaction } from "@/lib/db";

interface ExcelImportExportProps {
  transactions: Transaction[];
  isFiltered: any;
  filterDescription: string;
}

export function ExcelImportExport({
  transactions,
  isFiltered,
  filterDescription,
}: ExcelImportExportProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [showImportConfirm, setShowImportConfirm] = useState<{
    file: File;
    data: ExcelExportData;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      let exportData: ExcelExportData;

      if (isFiltered) {
        const [vendors, paymentMethods] = await Promise.all([
          budgetDB.getVendors(),
          budgetDB.getPaymentMethods(),
        ]);

        exportData = {
          transactions,
          vendors,
          paymentMethods,
        };
      } else {
        exportData = await budgetDB.exportData();
      }

      const filename = isFiltered
        ? "budget-data-filtered"
        : "budget-data-complete";
      exportToExcel(exportData, filename);

      setImportStatus({
        type: "success",
        message: `Successfully exported ${exportData.transactions.length} transactions to Excel`,
      });
    } catch (error) {
      console.error("Export failed:", error);
      setImportStatus({
        type: "error",
        message: "Failed to export data. Please try again.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      setImportStatus({
        type: "error",
        message: "Please select a valid Excel file (.xlsx or .xls)",
      });
      return;
    }

    setIsImporting(true);
    try {
      const data = await importFromExcel(file);
      setShowImportConfirm({ file, data });
    } catch (error) {
      console.error("Import parsing failed:", error);
      setImportStatus({
        type: "error",
        message: (error as Error).message || "Failed to parse Excel file",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const confirmImport = async () => {
    if (!showImportConfirm) return;

    setIsImporting(true);
    try {
      await budgetDB.importData(showImportConfirm.data, false);
      setImportStatus({
        type: "success",
        message: `Successfully imported ${showImportConfirm.data.transactions.length} transactions, ${showImportConfirm.data.vendors.length} vendors, and ${showImportConfirm.data.paymentMethods.length} payment methods`,
      });
      setShowImportConfirm(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      window.location.reload();
    } catch (error) {
      console.error("Import failed:", error);
      setImportStatus({
        type: "error",
        message: "Failed to import data. Please try again.",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const clearStatus = () => {
    setImportStatus(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Excel Import/Export
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1"
            >
              {isExpanded ? (
                <>
                  Hide <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Show <ChevronDown className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="space-y-4">
            {/* Export Section */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Export Data</Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  {isExporting ? "Exporting..." : "Export to Excel"}
                </Button>
                <div className="text-sm text-muted-foreground flex items-center">
                  {isFiltered ? (
                    <span>
                      Will export {transactions.length} filtered transactions (
                      {filterDescription})
                    </span>
                  ) : (
                    <span>Will export all data from all months</span>
                  )}
                </div>
              </div>
            </div>

            {/* Import Section */}
            <div className="space-y-2">
              <Label htmlFor="excel-import" className="text-sm font-medium">
                Import Data
              </Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  id="excel-import"
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileSelect}
                  disabled={isImporting}
                  className="file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-muted file:text-muted-foreground"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isImporting}
                  variant="outline"
                  className="flex items-center gap-2 whitespace-nowrap"
                >
                  <Upload className="h-4 w-4" />
                  {isImporting ? "Processing..." : "Choose File"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Select an Excel file (.xlsx or .xls) to import transactions,
                vendors, and payment methods
              </p>
            </div>

            {/* Status Messages */}
            {importStatus && (
              <div
                className={`flex items-center gap-2 p-3 rounded-md ${
                  importStatus.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {importStatus.type === "success" ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <span className="text-sm">{importStatus.message}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearStatus}
                  className="ml-auto h-6 w-6 p-0"
                >
                  ×
                </Button>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Import Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!showImportConfirm}
        onClose={() => setShowImportConfirm(null)}
        onConfirm={confirmImport}
        title="Confirm Import"
        description={
          showImportConfirm
            ? `Are you sure you want to import ${showImportConfirm.data.transactions.length} transactions, ${showImportConfirm.data.vendors.length} vendors, and ${showImportConfirm.data.paymentMethods.length} payment methods? This will add to your existing data.`
            : ""
        }
        confirmText="Import Data"
        cancelText="Cancel"
        variant="default"
      />
    </>
  );
}
