"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Briefcase, Loader2, Pencil, Trash2, MoreVertical } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { collection, addDoc, query, where, orderBy, getDocs, updateDoc, deleteDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface SalaryRecord {
    id: string;
    company: string;
    amount: number;
    description: string;
    date: Date;
    status: string;
    userId: string;
}

export default function SalaryPage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
    const [fetchLoading, setFetchLoading] = useState(true);
    const { user } = useAuth();

    // Form state
    const [company, setCompany] = useState("");
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState("");
    const [status, setStatus] = useState("Received");

    useEffect(() => {
        if (user) {
            fetchSalaries();
        }
    }, [user]);

    const fetchSalaries = async () => {
        if (!user) return;

        try {
            setFetchLoading(true);
            const q = query(
                collection(db, "salaries"),
                where("userId", "==", user.uid),
                orderBy("date", "desc")
            );

            const querySnapshot = await getDocs(q);
            const salaryData: SalaryRecord[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                salaryData.push({
                    id: doc.id,
                    company: data.company,
                    amount: data.amount,
                    description: data.description,
                    date: data.date.toDate(),
                    status: data.status,
                    userId: data.userId
                });
            });

            setSalaries(salaryData);
        } catch (error) {
            console.error("Error fetching salaries:", error);
            toast.error("Failed to load salary records");
        } finally {
            setFetchLoading(false);
        }
    };

    const resetForm = () => {
        setCompany("");
        setAmount("");
        setDescription("");
        setDate("");
        setStatus("Received");
        setIsEditMode(false);
        setEditingId(null);
    };

    const handleEdit = (salary: SalaryRecord) => {
        setIsEditMode(true);
        setEditingId(salary.id);
        setCompany(salary.company);
        setAmount(salary.amount.toString());
        setDescription(salary.description);
        setDate(salary.date.toISOString().split('T')[0]);
        setStatus(salary.status);
        setIsDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            setLoading(true);
            await deleteDoc(doc(db, "salaries", deleteId));
            toast.success("Salary deleted successfully!");
            setDeleteId(null);
            fetchSalaries();
        } catch (error) {
            console.error("Error deleting salary:", error);
            toast.error("Failed to delete salary");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (id: string, newStatus: string) => {
        try {
            await updateDoc(doc(db, "salaries", id), {
                status: newStatus
            });
            toast.success("Status updated successfully!");
            fetchSalaries();
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Failed to update status");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            toast.error("You must be logged in");
            return;
        }

        if (!company || !amount || !description || !date) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setLoading(true);

            if (isEditMode && editingId) {
                // Update existing
                await updateDoc(doc(db, "salaries", editingId), {
                    company,
                    amount: parseFloat(amount),
                    description,
                    date: Timestamp.fromDate(new Date(date)),
                    status,
                    updatedAt: Timestamp.now()
                });
                toast.success("Salary updated successfully!");
            } else {
                // Create new
                await addDoc(collection(db, "salaries"), {
                    company,
                    amount: parseFloat(amount),
                    description,
                    date: Timestamp.fromDate(new Date(date)),
                    status,
                    userId: user.uid,
                    createdAt: Timestamp.now()
                });
                toast.success("Salary added successfully!");
            }

            resetForm();
            setIsDialogOpen(false);
            fetchSalaries();
        } catch (error) {
            console.error("Error saving salary:", error);
            toast.error("Failed to save salary");
        } finally {
            setLoading(false);
        }
    };

    const totalThisYear = salaries.reduce((sum, s) => sum + s.amount, 0);
    const averageMonthly = salaries.length > 0 ? totalThisYear / salaries.length : 0;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-transparent rounded-2xl blur-3xl" />
                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl border bg-card/50 backdrop-blur-sm">
                    <div>
                        <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                            Salary Income
                        </h2>
                        <p className="text-muted-foreground mt-1">Manage your company salary and bonuses</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (!open) resetForm();
                    }}>
                        <DialogTrigger asChild>
                            <Button size="lg" className="gap-2 shadow-lg hover:shadow-xl transition-all bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600">
                                <Plus className="h-5 w-5" />
                                Add Salary
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle className="text-2xl">
                                        {isEditMode ? "Edit Salary Payment" : "Add Salary Payment"}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {isEditMode ? "Update salary payment details." : "Record a new salary or bonus payment."}
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-6 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="company">Company Name</Label>
                                        <Input
                                            id="company"
                                            placeholder="e.g. Tech Corp Inc."
                                            value={company}
                                            onChange={(e) => setCompany(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="amount">Amount (PKR)</Label>
                                        <Input
                                            id="amount"
                                            type="number"
                                            placeholder="150000.00"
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
                                            placeholder="e.g. Monthly Salary - December"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="status">Status</Label>
                                        <Select value={status} onValueChange={setStatus}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Received">✅ Received</SelectItem>
                                                <SelectItem value="Pending">⏳ Pending</SelectItem>
                                                <SelectItem value="Processing">🔄 Processing</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="date">Payment Date</Label>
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
                                    <Button type="submit" disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {isEditMode ? "Update Salary" : "Save Salary"}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="relative overflow-hidden border-0 shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-blue-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total This Year</CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">PKR {totalThisYear.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-2">{salaries.length} payments received</p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 via-green-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Average Monthly</CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">PKR {averageMonthly.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                        <p className="text-xs text-muted-foreground mt-2">{salaries.length > 0 ? "Based on records" : "No data yet"}</p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-indigo-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Records</CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">{salaries.length}</div>
                        <p className="text-xs text-muted-foreground mt-2">Salary payments</p>
                    </CardContent>
                </Card>
            </div>

            {/* Salary History Table */}
            <Card className="border-0 shadow-xl">
                <CardHeader>
                    <CardTitle className="text-xl">Salary History</CardTitle>
                    <CardDescription>
                        A complete record of your salary payments
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead className="font-semibold">Date</TableHead>
                                    <TableHead className="font-semibold">Company</TableHead>
                                    <TableHead className="font-semibold">Description</TableHead>
                                    <TableHead className="text-right font-semibold">Amount (PKR)</TableHead>
                                    <TableHead className="text-right font-semibold">Status</TableHead>
                                    <TableHead className="text-right font-semibold">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fetchLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12">
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                                        </TableCell>
                                    </TableRow>
                                ) : salaries.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <Briefcase className="h-12 w-12 opacity-20" />
                                                <p className="text-lg font-medium">No salary records yet</p>
                                                <p className="text-sm">Click "Add Salary" to record your first payment</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    salaries.map((salary) => (
                                        <TableRow key={salary.id} className="hover:bg-muted/50 transition-colors">
                                            <TableCell className="font-medium">
                                                {salary.date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </TableCell>
                                            <TableCell>{salary.company}</TableCell>
                                            <TableCell>{salary.description}</TableCell>
                                            <TableCell className="text-right font-semibold text-lg">
                                                PKR {salary.amount.toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Badge className={`cursor-pointer ${salary.status === 'Received' ? 'bg-green-500/10 text-green-700 hover:bg-green-500/20' :
                                                                salary.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20' :
                                                                    'bg-blue-500/10 text-blue-700 hover:bg-blue-500/20'
                                                            }`}>
                                                            {salary.status}
                                                        </Badge>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleStatusChange(salary.id, 'Received')}>
                                                            ✅ Received
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleStatusChange(salary.id, 'Pending')}>
                                                            ⏳ Pending
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => handleStatusChange(salary.id, 'Processing')}>
                                                            🔄 Processing
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => handleEdit(salary)}>
                                                            <Pencil className="mr-2 h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => setDeleteId(salary.id)}
                                                            className="text-red-600"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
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
                            This action cannot be undone. This will permanently delete this salary record.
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
