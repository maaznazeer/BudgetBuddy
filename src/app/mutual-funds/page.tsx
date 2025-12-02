"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, TrendingUp, TrendingDown, PieChart, Wallet, Loader2, Pencil, Trash2, MoreVertical } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { collection, addDoc, query, where, orderBy, getDocs, updateDoc, deleteDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface InvestmentRecord {
    id: string;
    fund: string;
    category: string;
    invested: number;
    currentValue: number;
    date: Date;
    userId: string;
}

export default function MutualFundsPage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [investments, setInvestments] = useState<InvestmentRecord[]>([]);
    const [fetchLoading, setFetchLoading] = useState(true);
    const { user } = useAuth();

    // Form state
    const [fund, setFund] = useState("");
    const [category, setCategory] = useState("");
    const [invested, setInvested] = useState("");
    const [currentValue, setCurrentValue] = useState("");
    const [date, setDate] = useState("");

    useEffect(() => {
        if (user) {
            fetchInvestments();
        }
    }, [user]);

    const fetchInvestments = async () => {
        if (!user) return;

        try {
            setFetchLoading(true);
            
            // Try with orderBy first (requires index)
            let querySnapshot;
            try {
                const q = query(
                    collection(db, "investments"),
                    where("userId", "==", user.uid),
                    orderBy("date", "desc")
                );
                querySnapshot = await getDocs(q);
            } catch (indexError: any) {
                // If index error, fetch without orderBy and sort in memory
                if (indexError.code === 'failed-precondition' || indexError.message?.includes('index')) {
                    console.warn("Index not ready, fetching without orderBy");
                    const q = query(
                        collection(db, "investments"),
                        where("userId", "==", user.uid)
                    );
                    querySnapshot = await getDocs(q);
                } else {
                    throw indexError;
                }
            }

            const investmentData: InvestmentRecord[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                investmentData.push({
                    id: doc.id,
                    fund: data.fund,
                    category: data.category,
                    invested: data.invested,
                    currentValue: data.currentValue || data.invested,
                    date: data.date.toDate(),
                    userId: data.userId
                });
            });

            // Sort by date descending if we fetched without orderBy
            investmentData.sort((a, b) => b.date.getTime() - a.date.getTime());

            setInvestments(investmentData);
        } catch (error) {
            console.error("Error fetching investments:", error);
            toast.error("Failed to load investments");
        } finally {
            setFetchLoading(false);
        }
    };

    const resetForm = () => {
        setFund("");
        setCategory("");
        setInvested("");
        setCurrentValue("");
        setDate("");
        setIsEditMode(false);
        setEditingId(null);
    };

    const handleEdit = (investment: InvestmentRecord) => {
        setIsEditMode(true);
        setEditingId(investment.id);
        setFund(investment.fund);
        setCategory(investment.category);
        setInvested(investment.invested.toString());
        setCurrentValue(investment.currentValue.toString());
        setDate(investment.date.toISOString().split('T')[0]);
        setIsDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            setLoading(true);
            await deleteDoc(doc(db, "investments", deleteId));
            toast.success("Investment deleted successfully!");
            setDeleteId(null);
            fetchInvestments();
        } catch (error) {
            console.error("Error deleting investment:", error);
            toast.error("Failed to delete investment");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            toast.error("You must be logged in");
            return;
        }

        if (!fund || !category || !invested || !currentValue || !date) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setLoading(true);

            const investedAmount = parseFloat(invested);
            const currentVal = parseFloat(currentValue);

            if (isEditMode && editingId) {
                // Update existing
                await updateDoc(doc(db, "investments", editingId), {
                    fund,
                    category,
                    invested: investedAmount,
                    currentValue: currentVal,
                    date: Timestamp.fromDate(new Date(date)),
                    updatedAt: Timestamp.now()
                });
                toast.success("Investment updated successfully!");
            } else {
                // Create new
                await addDoc(collection(db, "investments"), {
                    fund,
                    category,
                    invested: investedAmount,
                    currentValue: currentVal,
                    date: Timestamp.fromDate(new Date(date)),
                    userId: user.uid,
                    createdAt: Timestamp.now()
                });
                toast.success("Investment added successfully!");
            }

            resetForm();
            setIsDialogOpen(false);
            fetchInvestments();
        } catch (error) {
            console.error("Error saving investment:", error);
            toast.error("Failed to save investment");
        } finally {
            setLoading(false);
        }
    };

    const totalPortfolioValue = investments.reduce((sum, i) => sum + i.currentValue, 0);
    const totalInvested = investments.reduce((sum, i) => sum + i.invested, 0);
    const totalProfitLoss = totalPortfolioValue - totalInvested;
    const profitLossPercent = totalInvested > 0 ? ((totalProfitLoss / totalInvested) * 100).toFixed(2) : "0.00";

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-green-500/5 to-transparent rounded-2xl blur-3xl" />
                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl border bg-card/50 backdrop-blur-sm">
                    <div>
                        <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-green-600 to-green-400 bg-clip-text text-transparent">
                            Mutual Funds Portfolio
                        </h2>
                        <p className="text-muted-foreground mt-1">Track your investments and portfolio performance</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="lg" className="gap-2 shadow-lg hover:shadow-xl transition-all bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600">
                                <Plus className="h-5 w-5" />
                                Add Investment
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle className="text-2xl">
                                        {isEditMode ? "Edit Investment" : "Add Investment"}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {isEditMode ? "Update investment details." : "Record a new mutual fund investment."}
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-6 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="fund">Fund Name</Label>
                                        <Input
                                            id="fund"
                                            placeholder="e.g. Meezan Islamic Fund"
                                            value={fund}
                                            onChange={(e) => setFund(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="category">Category</Label>
                                        <Select value={category} onValueChange={setCategory} required>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="equity">📊 Equity Fund</SelectItem>
                                                <SelectItem value="income">💰 Income Fund</SelectItem>
                                                <SelectItem value="balanced">⚖️ Balanced Fund</SelectItem>
                                                <SelectItem value="money">💵 Money Market</SelectItem>
                                                <SelectItem value="islamic">🕌 Islamic Fund</SelectItem>
                                                <SelectItem value="index">📈 Index Fund</SelectItem>
                                                <SelectItem value="other">📦 Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="invested">Invested Amount (PKR)</Label>
                                        <Input
                                            id="invested"
                                            type="number"
                                            placeholder="100000.00"
                                            className="text-lg"
                                            value={invested}
                                            onChange={(e) => setInvested(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="current">Current Value (PKR)</Label>
                                        <Input
                                            id="current"
                                            type="number"
                                            placeholder="125000.00"
                                            className="text-lg"
                                            value={currentValue}
                                            onChange={(e) => setCurrentValue(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="date">Purchase Date</Label>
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
                                    <Button type="button" variant="outline" onClick={() => {
                                        setIsDialogOpen(false);
                                        resetForm();
                                    }}>Cancel</Button>
                                    <Button type="submit" disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {isEditMode ? "Update Investment" : "Save Investment"}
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
                    <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 via-green-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Wallet className="h-4 w-4" />
                            Total Portfolio Value
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">PKR {totalPortfolioValue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-2">{investments.length} investments</p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-blue-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <PieChart className="h-4 w-4" />
                            Total Invested
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">PKR {totalInvested.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-2">Principal amount</p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 via-emerald-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Current Profit/Loss
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className={`text-3xl font-bold ${totalProfitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {totalProfitLoss >= 0 ? '+' : ''}PKR {totalProfitLoss.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                            {totalProfitLoss >= 0 ? '+' : ''}{profitLossPercent}% returns
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Portfolio Holdings Table */}
            <Card className="border-0 shadow-xl">
                <CardHeader>
                    <CardTitle className="text-xl">Portfolio Holdings</CardTitle>
                    <CardDescription>
                        Your current mutual fund investments and performance
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead className="font-semibold">Fund Name</TableHead>
                                    <TableHead className="font-semibold">Category</TableHead>
                                    <TableHead className="text-right font-semibold">Invested (PKR)</TableHead>
                                    <TableHead className="text-right font-semibold">Current Value (PKR)</TableHead>
                                    <TableHead className="text-right font-semibold">Returns</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fetchLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12">
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                                        </TableCell>
                                    </TableRow>
                                ) : investments.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <TrendingUp className="h-12 w-12 opacity-20" />
                                                <p className="text-lg font-medium">No investments yet</p>
                                                <p className="text-sm">Click "Add Investment" to start building your portfolio</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    investments.map((investment) => {
                                        const profitLoss = investment.currentValue - investment.invested;
                                        const profitLossPercent = ((profitLoss / investment.invested) * 100).toFixed(2);
                                        return (
                                            <TableRow key={investment.id} className="hover:bg-muted/50 transition-colors">
                                                <TableCell className="font-medium">{investment.fund}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="capitalize">
                                                        {investment.category}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-semibold">
                                                    PKR {investment.invested.toLocaleString()}
                                                </TableCell>
                                                <TableCell className="text-right font-semibold">
                                                    PKR {investment.currentValue.toLocaleString()}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <span className={`font-semibold ${profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                            {profitLoss >= 0 ? '+' : ''}PKR {Math.abs(profitLoss).toLocaleString()}
                                                        </span>
                                                        <span className={`text-sm ${profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                            ({profitLoss >= 0 ? '+' : ''}{profitLossPercent}%)
                                                        </span>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon">
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem onClick={() => handleEdit(investment)}>
                                                                    <Pencil className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    onClick={() => setDeleteId(investment.id)}
                                                                    className="text-red-600"
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete this investment.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
