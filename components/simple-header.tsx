"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SimpleHeaderProps {
  onAddExpense: () => void;
}

export function SimpleHeader({ onAddExpense }: SimpleHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-card px-6 py-4 shadow-md">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
            ₹
          </div>
          <Link href="/">
            <h1 className="text-xl font-semibold text-foreground hover:text-primary transition-colors">
              budgy
            </h1>
          </Link>
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <nav className="flex items-center gap-6">
            <Link href="/">
              <span
                className={`text-sm font-medium pb-1 transition-colors ${
                  pathname === "/"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                All Expenses
              </span>
            </Link>
            <Link href="/reports">
              <span
                className={`text-sm font-medium pb-1 transition-colors ${
                  pathname === "/reports"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Reports
              </span>
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Button onClick={onAddExpense}>
              <Plus className="h-4 w-4 mr-2" />
              Add Expense
            </Button>
          </div>
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden mt-4 flex flex-col gap-4">
          <Link href="/" onClick={() => setMenuOpen(false)}>
            <span
              className={`block text-sm font-medium transition-colors ${
                pathname === "/"
                  ? "text-foreground border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All Expenses
            </span>
          </Link>
          <Link href="/reports" onClick={() => setMenuOpen(false)}>
            <span
              className={`block text-sm font-medium transition-colors ${
                pathname === "/reports"
                  ? "text-foreground border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Reports
            </span>
          </Link>
          <Button onClick={onAddExpense}>
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
        </div>
      )}
    </header>
  );
}
