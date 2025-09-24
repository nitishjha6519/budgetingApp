"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Filter, X, Eye, EyeOff } from "lucide-react";
import { getCurrentMonth } from "@/lib/db";

interface TransactionFiltersProps {
  filters: {
    month: string;
    vendor: string;
    paymentMethod: string;
    dateRange: { start: string; end: string };
  };
  onFiltersChange: (filters: any) => void;
  vendors: string[];
  paymentMethods: string[];
}

export function TransactionFilters({
  filters,
  onFiltersChange,
  vendors,
  paymentMethods,
}: TransactionFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  const updateFilter = (key: string, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const updateDateRange = (key: string, value: string) => {
    onFiltersChange({
      ...filters,
      dateRange: { ...filters.dateRange, [key]: value },
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      month: getCurrentMonth(),
      vendor: "",
      paymentMethod: "",
      dateRange: { start: "", end: "" },
    });
  };

  const hasActiveFilters =
    filters.vendor ||
    filters.paymentMethod ||
    filters.dateRange.start ||
    filters.dateRange.end;

  return (
    <div className="space-y-4">
      {/* Toggle button (top-left) */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowFilters(!showFilters)}
      >
        {showFilters ? (
          <>
            <EyeOff className="h-4 w-4 mr-1" /> Hide Filters
          </>
        ) : (
          <>
            <Eye className="h-4 w-4 mr-1" /> Show Filters
          </>
        )}
      </Button>

      {/* Filters card, only when toggled */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <Label htmlFor="month-filter">Month</Label>
                <Input
                  id="month-filter"
                  type="month"
                  value={filters.month}
                  onChange={(e) => updateFilter("month", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => updateDateRange("start", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => updateDateRange("end", e.target.value)}
                />
              </div>
              <div>
                <Label>Vendor</Label>
                <Select
                  value={filters.vendor}
                  onValueChange={(value: any) =>
                    updateFilter("vendor", value === "all" ? "" : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All vendors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All vendors</SelectItem>
                    {vendors.map((vendor) => (
                      <SelectItem key={vendor} value={vendor}>
                        {vendor}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select
                  value={filters.paymentMethod}
                  onValueChange={(value: any) =>
                    updateFilter("paymentMethod", value === "all" ? "" : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All methods" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All methods</SelectItem>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
