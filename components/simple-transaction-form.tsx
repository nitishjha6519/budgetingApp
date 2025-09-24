"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, X, Plus, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import type { Transaction } from "@/lib/db";
import { cn } from "@/lib/utils";
import { getCurrentMonth, getMonthFromDate } from "@/lib/db";

interface SimpleTransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transaction: Omit<Transaction, "id">) => void;
  vendors: string[];
  paymentMethods: string[];
  onAddVendor?: (name: string) => Promise<void>;
  onAddPaymentMethod?: (name: string) => Promise<void>;
}

export function SimpleTransactionForm({
  isOpen,
  onClose,
  onSubmit,
  vendors,
  paymentMethods,
  onAddVendor,
  onAddPaymentMethod,
}: SimpleTransactionFormProps) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState<Date>(new Date());
  const [month, setMonth] = useState(getCurrentMonth());
  const [vendor, setVendor] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash"); // Default to Cash as specified
  const [newVendor, setNewVendor] = useState("");
  const [newPaymentMethod, setNewPaymentMethod] = useState("");
  const [showNewVendor, setShowNewVendor] = useState(false);
  const [showNewPaymentMethod, setShowNewPaymentMethod] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleDateChange = (newDate: Date | undefined) => {
    if (newDate) {
      setDate(newDate);
      setMonth(getMonthFromDate(newDate.toISOString().split("T")[0]));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!amount || Number.parseFloat(amount) <= 0) {
      newErrors.amount = "Amount must be greater than 0";
    }

    if (!vendor) {
      newErrors.vendor = "Please select a vendor";
    }

    if (!paymentMethod) {
      newErrors.paymentMethod = "Please select a payment method";
    }

    if (!date) {
      newErrors.date = "Please select a date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const transaction: Omit<Transaction, "id"> = {
      amount: Number.parseFloat(amount),
      date: date.toISOString().split("T")[0],
      month, // Use editable month field
      vendor,
      paymentMethod,
      createdAt: new Date().toISOString(),
    };

    onSubmit(transaction);

    // Reset form
    setAmount("");
    setVendor("");
    setPaymentMethod("Cash"); // Reset to default Cash
    setDate(new Date());
    setMonth(getCurrentMonth());
    setErrors({});
    onClose();
  };

  const handleAddVendor = async () => {
    if (!newVendor.trim() || !onAddVendor) return;

    try {
      await onAddVendor(newVendor.trim());
      setVendor(newVendor.trim());
      setNewVendor("");
      setShowNewVendor(false);
    } catch (error) {
      console.error("Failed to add vendor:", error);
    }
  };

  const handleAddPaymentMethod = async () => {
    if (!newPaymentMethod.trim() || !onAddPaymentMethod) return;

    try {
      await onAddPaymentMethod(newPaymentMethod.trim());
      setPaymentMethod(newPaymentMethod.trim());
      setNewPaymentMethod("");
      setShowNewPaymentMethod(false);
    } catch (error) {
      console.error("Failed to add payment method:", error);
    }
  };

  const allVendors = [
    "Local Shop",
    ...vendors.filter((v) => v !== "Local Shop"),
  ];

  const allPaymentMethods = [
    "Cash",
    ...paymentMethods.filter((p) => p !== "Cash"),
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">
              Add New Expense
            </DialogTitle>
            {/* <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button> */}
          </div>
          <p className="text-sm text-muted-foreground">
            Record a new expense to track your spending.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="amount" className="text-sm font-medium">
              Amount *
            </Label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                ₹
              </span>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={cn("pl-8", errors.amount && "border-red-500")}
                placeholder="0.00"
                required
              />
            </div>
            {errors.amount && (
              <div className="flex items-center gap-1 mt-1 text-sm text-red-500">
                <AlertCircle className="h-3 w-3" />
                {errors.amount}
              </div>
            )}
          </div>

          <div>
            <Label className="text-sm font-medium">Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal mt-1",
                    !date && "text-muted-foreground",
                    errors.date && "border-red-500"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "MMMM do, yyyy") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={handleDateChange}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {errors.date && (
              <div className="flex items-center gap-1 mt-1 text-sm text-red-500">
                <AlertCircle className="h-3 w-3" />
                {errors.date}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="month" className="text-sm font-medium">
              Month
            </Label>
            <Input
              id="month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Vendor *</Label>
            <div className="space-y-2 mt-1">
              <Select value={vendor} onValueChange={setVendor} required>
                <SelectTrigger
                  className={cn(errors.vendor && "border-red-500")}
                >
                  <SelectValue placeholder="Select vendor" />
                </SelectTrigger>
                <SelectContent>
                  {allVendors.map((v) => (
                    <SelectItem key={v} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                  <SelectItem value="__add_new__">
                    <div className="flex items-center">
                      <Plus className="mr-2 h-4 w-4" />
                      Add new vendor
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              {(vendor === "__add_new__" || showNewVendor) && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter vendor name"
                    value={newVendor}
                    onChange={(e) => setNewVendor(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddVendor()}
                  />
                  <Button type="button" size="sm" onClick={handleAddVendor}>
                    Add
                  </Button>
                </div>
              )}
            </div>
            {errors.vendor && (
              <div className="flex items-center gap-1 mt-1 text-sm text-red-500">
                <AlertCircle className="h-3 w-3" />
                {errors.vendor}
              </div>
            )}
          </div>

          <div>
            <Label className="text-sm font-medium">Payment Method *</Label>
            <div className="space-y-2 mt-1">
              <Select
                value={paymentMethod}
                onValueChange={setPaymentMethod}
                required
              >
                <SelectTrigger
                  className={cn(errors.paymentMethod && "border-red-500")}
                >
                  <SelectValue placeholder="Cash" />
                </SelectTrigger>
                <SelectContent>
                  {allPaymentMethods.map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                  <SelectItem value="__add_new__">
                    <div className="flex items-center">
                      <Plus className="mr-2 h-4 w-4" />
                      Add new payment method
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              {(paymentMethod === "__add_new__" || showNewPaymentMethod) && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter payment method name"
                    value={newPaymentMethod}
                    onChange={(e) => setNewPaymentMethod(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleAddPaymentMethod()
                    }
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleAddPaymentMethod}
                  >
                    Add
                  </Button>
                </div>
              )}
            </div>
            {errors.paymentMethod && (
              <div className="flex items-center gap-1 mt-1 text-sm text-red-500">
                <AlertCircle className="h-3 w-3" />
                {errors.paymentMethod}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 bg-transparent"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Add Expense
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
