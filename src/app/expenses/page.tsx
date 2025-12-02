"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, ArrowDownRight, ShoppingBag, Coffee, Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { collection, addDoc, query, where, orderBy, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface ExpenseRecord {
    id: string;
    category: string;
    amount: number;
    description: string;
    date: Date;
    userId: string;
}

const categoryIcons: Record<string, string> = {
    food: "🍔",
    transport: "🚗",
    shopping: "🛍️",
    accessories: "📱",
    gifts: "🎁",
    utilities: "💡",
    entertainment: "🎬",
    healthcare: "🏥",
    education: "📚",
    other: "📦"
};

const categoryColors: Record<string, string> = {
    food: "bg-orange-50 text-orange-700 border-orange-200",
    transport: "bg-green-50 text-green-700 border-green-200",
    shopping: "bg-purple-50 text-purple-700 border-purple-200",
    accessories: "bg-blue-50 text-blue-700 border-blue-200",
    gifts: "bg-pink-50 text-pink-700 border-pink-200",
    utilities: "bg-yellow-50 text-yellow-700 border-yellow-200",
    entertainment: "bg-indigo-50 text-indigo-700 border-indigo-200",
    healthcare: "bg-red-50 text-red-700 border-red-200",
    education: "bg-cyan-50 text-cyan-700 border-cyan-200",
    other: "bg-gray-50 text-gray-700 border-gray-200"
};

export default function ExpensesPage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
    const [fetchLoading, setFetchLoading] = useState(true);
    const { user } = useAuth();

    // Form state
    const [category, setCategory] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState("");

    useEffect(() => {
        if (user) {
            fetchExpenses();
        }
    }, [user]);

    const fetchExpenses = async () => {
        if (!user) return;

        try {
            setFetchLoading(true);
            
            // Try with orderBy first (requires index)
            let querySnapshot;
            try {
                const q = query(
                    collection(db, "expenses"),
                    where("userId", "==", user.uid),
                    orderBy("date", "desc")
                );
                querySnapshot = await getDocs(q);
            } catch (indexError: any) {
                // If index error, fetch without orderBy and sort in memory
                if (indexError.code === 'failed-precondition' || indexError.message?.includes('index')) {
                    console.warn("Index not ready, fetching without orderBy");
                    const q = query(
                        collection(db, "expenses"),
                        where("userId", "==", user.uid)
                    );
                    querySnapshot = await getDocs(q);
                } else {
                    throw indexError;
                }
            }

            const expenseData: ExpenseRecord[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                expenseData.push({
                    id: doc.id,
                    category: data.category,
                    amount: data.amount,
                    description: data.description,
                    date: data.date.toDate(),
                    userId: data.userId
                });
            });

            // Sort by date descending if we fetched without orderBy
            expenseData.sort((a, b) => b.date.getTime() - a.date.getTime());

            setExpenses(expenseData);
        } catch (error) {
            console.error("Error fetching expenses:", error);
            toast.error("Failed to load expenses");
        } finally {
            setFetchLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            toast.error("You must be logged in to add expense");
            return;
        }

        if (!category || !amount || !description || !date) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setLoading(true);

            await addDoc(collection(db, "expenses"), {
                category,
                amount: parseFloat(amount),
                description,
                date: Timestamp.fromDate(new Date(date)),
                userId: user.uid,
                createdAt: Timestamp.now()
            });

            toast.success("Expense added successfully!");

            // Reset form
            setCategory("");
            setAmount("");
            setDescription("");
            setDate("");
            setIsDialogOpen(false);

            // Refresh list
            fetchExpenses();
        } catch (error) {
            console.error("Error adding expense:", error);
            toast.error("Failed to add expense. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const dailyAverage = expenses.length > 0 ? totalSpent / 30 : 0;

    // Get top category
    const categoryTotals: Record<string, number> = {};
    expenses.forEach(e => {
        categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    });
    const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent rounded-2xl blur-3xl" />
                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl border bg-card/50 backdrop-blur-sm">
                    <div>
                        <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
                            Expense Tracker
                        </h2>
                        <p className="text-muted-foreground mt-1">Monitor your daily spending and budget</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="lg" variant="destructive" className="gap-2 shadow-lg hover:shadow-xl transition-all bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600">
                                <Plus className="h-5 w-5" />
                                Add Expense
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle className="text-2xl">Add Expense</DialogTitle>
                                    <DialogDescription>
                                        Record a new expense transaction.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-6 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="category">Category</Label>
                                        <Select value={category} onValueChange={setCategory} required>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="food">🍔 Food & Dining</SelectItem>
                                                <SelectItem value="transport">🚗 Transport</SelectItem>
                                                <SelectItem value="shopping">🛍️ Shopping</SelectItem>
                                                <SelectItem value="accessories">📱 Accessories</SelectItem>
                                                <SelectItem value="gifts">🎁 Gifts</SelectItem>
                                                <SelectItem value="utilities">💡 Utilities</SelectItem>
                                                <SelectItem value="entertainment">🎬 Entertainment</SelectItem>
                                                <SelectItem value="healthcare">🏥 Healthcare</SelectItem>
                                                <SelectItem value="education">📚 Education</SelectItem>
                                                <SelectItem value="other">📦 Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="amount">Amount (PKR)</Label>
                                        <Input
                                            id="amount"
                                            type="number"
                                            placeholder="2500.00"
                                            className="text-lg"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="description">Description</Label>
                                        <Input
                                            id="description"
                                            placeholder="e.g. Lunch with team, Grocery shopping"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="date">Date</Label>
                                        <Input
                                            id="date"
                                            type="date"
                                            value={date}
                                            onChange={(e) => setDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                                    <Button type="submit" variant="destructive" disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Save Expense
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-red-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <ArrowDownRight className="h-4 w-4" />
                            Total Spent (Month)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">PKR {totalSpent.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-2">{expenses.length} transactions</p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-orange-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Coffee className="h-4 w-4" />
                            Top Category
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-2xl font-bold capitalize">{topCategory ? topCategory[0] : "-"}</div>
                        <p className="text-xs text-muted-foreground mt-2">
                            {topCategory ? `PKR ${topCategory[1].toLocaleString()} spent` : "No data yet"}
                        </p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 via-amber-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <ShoppingBag className="h-4 w-4" />
                            Daily Average
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">PKR {dailyAverage.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                        <p className="text-xs text-muted-foreground mt-2">Per day this month</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Expenses Table */}
            <Card className="border-0 shadow-xl">
                <CardHeader>
                    <CardTitle className="text-xl">Recent Expenses</CardTitle>
                    <CardDescription>
                        Your latest spending transactions
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead className="font-semibold">Date</TableHead>
                                    <TableHead className="font-semibold">Category</TableHead>
                                    <TableHead className="font-semibold">Description</TableHead>
                                    <TableHead className="text-right font-semibold">Amount (PKR)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fetchLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-12">
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                                        </TableCell>
                                    </TableRow>
                                ) : expenses.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <ShoppingBag className="h-12 w-12 opacity-20" />
                                                <p className="text-lg font-medium">No expenses recorded yet</p>
                                                <p className="text-sm">Click "Add Expense" to start tracking your spending</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    expenses.map((expense) => (
                                        <TableRow key={expense.id} className="hover:bg-muted/50 transition-colors">
                                            <TableCell className="font-medium">
                                                {expense.date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={categoryColors[expense.category] || categoryColors.other}>
                                                    {categoryIcons[expense.category]} {expense.category.charAt(0).toUpperCase() + expense.category.slice(1)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{expense.description}</TableCell>
                                            <TableCell className="text-right font-semibold text-lg text-red-600">
                                                -PKR {expense.amount.toLocaleString()}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
