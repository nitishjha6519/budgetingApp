export interface Transaction {
  id?: number;
  amount: number;
  date: string;
  month: string;
  vendor: string;
  paymentMethod: string;
  notes?: string;
  createdAt: string;
}

export interface SavedVendor {
  id?: number;
  name: string;
  createdAt: string;
}

export interface SavedPaymentMethod {
  id?: number;
  name: string;
  createdAt: string;
}

class BudgetDB {
  private db: IDBDatabase | null = null;
  private readonly dbName = "BudgetApp";
  private readonly version = 1;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Transactions store
        if (!db.objectStoreNames.contains("transactions")) {
          const transactionStore = db.createObjectStore("transactions", {
            keyPath: "id",
            autoIncrement: true,
          });
          transactionStore.createIndex("date", "date");
          transactionStore.createIndex("month", "month");
          transactionStore.createIndex("vendor", "vendor");
          transactionStore.createIndex("paymentMethod", "paymentMethod");
        }

        // Saved vendors store
        if (!db.objectStoreNames.contains("vendors")) {
          const vendorStore = db.createObjectStore("vendors", {
            keyPath: "id",
            autoIncrement: true,
          });
          vendorStore.createIndex("name", "name", { unique: true });
        }

        // Saved payment methods store
        if (!db.objectStoreNames.contains("paymentMethods")) {
          const paymentStore = db.createObjectStore("paymentMethods", {
            keyPath: "id",
            autoIncrement: true,
          });
          paymentStore.createIndex("name", "name", { unique: true });
        }
      };
    });
  }

  // Transaction operations
  async addTransaction(transaction: Omit<Transaction, "id">): Promise<number> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["transactions"], "readwrite");
      const store = tx.objectStore("transactions");
      const request = store.add(transaction);

      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getTransactions(filters?: {
    month?: string;
    date?: string;
    vendor?: string;
    paymentMethod?: string;
  }): Promise<Transaction[]> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["transactions"], "readonly");
      const store = tx.objectStore("transactions");
      const request = store.getAll();

      request.onsuccess = () => {
        let transactions = request.result as Transaction[];

        // Apply filters
        if (filters) {
          if (filters.month) {
            transactions = transactions.filter(
              (t) => t.month === filters.month
            );
          }
          if (filters.date) {
            transactions = transactions.filter((t) => t.date === filters.date);
          }
          if (filters.vendor) {
            transactions = transactions.filter(
              (t) => t.vendor === filters.vendor
            );
          }
          if (filters.paymentMethod) {
            transactions = transactions.filter(
              (t) => t.paymentMethod === filters.paymentMethod
            );
          }
        }

        // Sort by date descending
        transactions.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        resolve(transactions);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async updateTransaction(transaction: Transaction): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["transactions"], "readwrite");
      const store = tx.objectStore("transactions");
      const request = store.put(transaction);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTransaction(id: number): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["transactions"], "readwrite");
      const store = tx.objectStore("transactions");
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Vendor operations
  async addVendor(name: string): Promise<number> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["vendors"], "readwrite");
      const store = tx.objectStore("vendors");
      const vendor: Omit<SavedVendor, "id"> = {
        name,
        createdAt: new Date().toISOString(),
      };
      const request = store.add(vendor);

      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getVendors(): Promise<SavedVendor[]> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["vendors"], "readonly");
      const store = tx.objectStore("vendors");
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Payment method operations
  async addPaymentMethod(name: string): Promise<number> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["paymentMethods"], "readwrite");
      const store = tx.objectStore("paymentMethods");
      const method: Omit<SavedPaymentMethod, "id"> = {
        name,
        createdAt: new Date().toISOString(),
      };
      const request = store.add(method);

      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    });
  }

  async getPaymentMethods(): Promise<SavedPaymentMethod[]> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(["paymentMethods"], "readonly");
      const store = tx.objectStore("paymentMethods");
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Export/Import operations
  async exportData(): Promise<{
    transactions: Transaction[];
    vendors: SavedVendor[];
    paymentMethods: SavedPaymentMethod[];
  }> {
    const [transactions, vendors, paymentMethods] = await Promise.all([
      this.getTransactions(),
      this.getVendors(),
      this.getPaymentMethods(),
    ]);

    return { transactions, vendors, paymentMethods };
  }

  async importData(
    data: {
      transactions: Transaction[];
      vendors: SavedVendor[];
      paymentMethods: SavedPaymentMethod[];
    },
    overwrite = false
  ): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    if (overwrite) {
      await this.clearAllData();
    }

    // Import vendors
    for (const vendor of data.vendors) {
      try {
        await this.addVendor(vendor.name);
      } catch (error) {
        // Ignore duplicate vendor errors
      }
    }

    // Import payment methods
    for (const method of data.paymentMethods) {
      try {
        await this.addPaymentMethod(method.name);
      } catch (error) {
        // Ignore duplicate method errors
      }
    }

    // Import transactions
    for (const transaction of data.transactions) {
      const { id, ...transactionData } = transaction;
      await this.addTransaction(transactionData);
    }
  }

  async clearAllData(): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(
        ["transactions", "vendors", "paymentMethods"],
        "readwrite"
      );

      const clearTransactions = tx.objectStore("transactions").clear();
      const clearVendors = tx.objectStore("vendors").clear();
      const clearMethods = tx.objectStore("paymentMethods").clear();

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

// Singleton instance
export const budgetDB = new BudgetDB();

export const initializeDefaultData = async (): Promise<void> => {
  try {
    await budgetDB.init();

    // Add default payment methods if they don't exist
    const existingMethods = await budgetDB.getPaymentMethods();
    const defaultMethods = ["Cash"];

    for (const method of defaultMethods) {
      const exists = existingMethods.some((m) => m.name === method);
      if (!exists) {
        try {
          await budgetDB.addPaymentMethod(method);
        } catch (error) {
          // Ignore duplicate errors
        }
      }
    }

    // Add default vendors if they don't exist
    const existingVendors = await budgetDB.getVendors();
    const defaultVendors = ["Local Shop"];

    for (const vendor of defaultVendors) {
      const exists = existingVendors.some((v) => v.name === vendor);
      if (!exists) {
        try {
          await budgetDB.addVendor(vendor);
        } catch (error) {
          // Ignore duplicate errors
        }
      }
    }
  } catch (error) {
    console.error("Failed to initialize default data:", error);
  }
};

// Utility functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

export const getCurrentMonth = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export const getMonthFromDate = (dateString: string): string => {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}`;
};
