"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Briefcase, Clock, DollarSign, TrendingUp, Calculator, ArrowRightLeft, Loader2, Pencil, Trash2, MoreVertical } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { collection, addDoc, query, where, orderBy, getDocs, updateDoc, deleteDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface FreelanceRecord {
    id: string;
    client: string;
    project: string;
    amount: number;
    status: string;
    date: Date;
    userId: string;
}

export default function FreelancePage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [freelanceProjects, setFreelanceProjects] = useState<FreelanceRecord[]>([]);
    const [fetchLoading, setFetchLoading] = useState(true);
    const { user } = useAuth();

    // Form state
    const [client, setClient] = useState("");
    const [project, setProject] = useState("");
    const [amount, setAmount] = useState("");
    const [status, setStatus] = useState("paid");
    const [date, setDate] = useState("");

    // Converter state
    const [usdAmount, setUsdAmount] = useState("");
    const [exchangeRate, setExchangeRate] = useState("278"); // Default PKR/USD rate

    useEffect(() => {
        if (user) {
            fetchFreelanceProjects();
        }
    }, [user]);

    const fetchFreelanceProjects = async () => {
        if (!user) return;

        try {
            setFetchLoading(true);
            
            // Try with orderBy first (requires index)
            let querySnapshot;
            try {
                const q = query(
                    collection(db, "freelance"),
                    where("userId", "==", user.uid),
                    orderBy("date", "desc")
                );
                querySnapshot = await getDocs(q);
            } catch (indexError: any) {
                // If index error, fetch without orderBy and sort in memory
                if (indexError.code === 'failed-precondition' || indexError.message?.includes('index')) {
                    console.warn("Index not ready, fetching without orderBy");
                    const q = query(
                        collection(db, "freelance"),
                        where("userId", "==", user.uid)
                    );
                    querySnapshot = await getDocs(q);
                } else {
                    throw indexError;
                }
            }

            const projectData: FreelanceRecord[] = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                projectData.push({
                    id: doc.id,
                    client: data.client,
                    project: data.project,
                    amount: data.amount,
                    status: data.status,
                    date: data.date.toDate(),
                    userId: data.userId
                });
            });

            // Sort by date descending if we fetched without orderBy
            projectData.sort((a, b) => b.date.getTime() - a.date.getTime());

            setFreelanceProjects(projectData);
        } catch (error) {
            console.error("Error fetching freelance projects:", error);
            toast.error("Failed to load freelance projects");
        } finally {
            setFetchLoading(false);
        }
    };

    const resetForm = () => {
        setClient("");
        setProject("");
        setAmount("");
        setStatus("paid");
        setDate("");
        setIsEditMode(false);
        setEditingId(null);
    };

    const handleEdit = (project: FreelanceRecord) => {
        setIsEditMode(true);
        setEditingId(project.id);
        setClient(project.client);
        setProject(project.project);
        setAmount(project.amount.toString());
        setStatus(project.status);
        setDate(project.date.toISOString().split('T')[0]);
        setIsDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!deleteId) return;

        try {
            setLoading(true);
            await deleteDoc(doc(db, "freelance", deleteId));
            toast.success("Project deleted successfully!");
            setDeleteId(null);
            fetchFreelanceProjects();
        } catch (error) {
            console.error("Error deleting project:", error);
            toast.error("Failed to delete project");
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

        if (!client || !project || !amount || !date) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setLoading(true);

            if (isEditMode && editingId) {
                // Update existing
                await updateDoc(doc(db, "freelance", editingId), {
                    client,
                    project,
                    amount: parseFloat(amount),
                    status,
                    date: Timestamp.fromDate(new Date(date)),
                    updatedAt: Timestamp.now()
                });
                toast.success("Project updated successfully!");
            } else {
                // Create new
                await addDoc(collection(db, "freelance"), {
                    client,
                    project,
                    amount: parseFloat(amount),
                    status,
                    date: Timestamp.fromDate(new Date(date)),
                    userId: user.uid,
                    createdAt: Timestamp.now()
                });
                toast.success("Project added successfully!");
            }

            resetForm();
            setIsDialogOpen(false);
            fetchFreelanceProjects();
        } catch (error) {
            console.error("Error saving project:", error);
            toast.error("Failed to save project");
        } finally {
            setLoading(false);
        }
    };

    const calculatePKR = () => {
        if (usdAmount && exchangeRate) {
            return (parseFloat(usdAmount) * parseFloat(exchangeRate)).toFixed(2);
        }
        return "0.00";
    };

    const totalEarnings = freelanceProjects.reduce((sum, p) => sum + p.amount, 0);
    const activeProjects = freelanceProjects.filter(p => p.status === "pending" || p.status === "invoiced").length;
    const pendingPayments = freelanceProjects
        .filter(p => p.status === "pending" || p.status === "invoiced")
        .reduce((sum, p) => sum + p.amount, 0);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-indigo-500/5 to-transparent rounded-2xl blur-3xl" />
                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl border bg-card/50 backdrop-blur-sm">
                    <div>
                        <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-400 bg-clip-text text-transparent">
                            Freelance Projects
                        </h2>
                        <p className="text-muted-foreground mt-1">Track your freelance work and client payments (USD)</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="lg" className="gap-2 shadow-lg hover:shadow-xl transition-all bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600">
                                <Plus className="h-5 w-5" />
                                Add Project
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle className="text-2xl">
                                        {isEditMode ? "Edit Freelance Project" : "Add Freelance Project"}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {isEditMode ? "Update freelance project details." : "Record a new freelance project or payment in USD."}
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-6 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="client">Client Name</Label>
                                        <Input
                                            id="client"
                                            placeholder="e.g. Design Studio"
                                            value={client}
                                            onChange={(e) => setClient(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="project">Project Name</Label>
                                        <Input
                                            id="project"
                                            placeholder="e.g. Website Redesign"
                                            value={project}
                                            onChange={(e) => setProject(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="amount">Amount (USD)</Label>
                                        <Input
                                            id="amount"
                                            type="number"
                                            placeholder="1200.00"
                                            className="text-lg"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="status">Payment Status</Label>
                                        <Select value={status} onValueChange={setStatus}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="paid">✅ Paid</SelectItem>
                                                <SelectItem value="pending">⏳ Pending</SelectItem>
                                                <SelectItem value="invoiced">📄 Invoiced</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="date">Completion Date</Label>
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
                                        {isEditMode ? "Update Project" : "Save Project"}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* USD to PKR Converter */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-indigo-500/5 to-purple-500/5">
                <CardHeader>
                    <CardTitle className="text-xl flex items-center gap-2">
                        <Calculator className="h-5 w-5" />
                        USD to PKR Converter
                    </CardTitle>
                    <CardDescription>
                        Convert your freelance earnings to Pakistani Rupees
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6 md:grid-cols-3">
                        <div className="grid gap-2">
                            <Label htmlFor="usd">Amount (USD)</Label>
                            <Input
                                id="usd"
                                type="number"
                                placeholder="100"
                                value={usdAmount}
                                onChange={(e) => setUsdAmount(e.target.value)}
                                className="text-lg font-semibold"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="rate">Exchange Rate (PKR/USD)</Label>
                            <Input
                                id="rate"
                                type="number"
                                placeholder="278"
                                value={exchangeRate}
                                onChange={(e) => setExchangeRate(e.target.value)}
                                className="text-lg font-semibold"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label>Converted Amount (PKR)</Label>
                            <div className="h-11 px-3 rounded-md border bg-muted/50 flex items-center">
                                <span className="text-lg font-bold text-primary">
                                    PKR {calculatePKR()}
                                </span>
                            </div>
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-4">
                        💡 Tip: Update the exchange rate to get accurate conversions
                    </p>
                </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-indigo-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            Total Earnings
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">USD {totalEarnings.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-2">{freelanceProjects.length} projects</p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-blue-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Briefcase className="h-4 w-4" />
                            Active Projects
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">{activeProjects}</div>
                        <p className="text-xs text-muted-foreground mt-2">{activeProjects > 0 ? "In progress" : "No active projects"}</p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 via-yellow-500/10 to-transparent" />
                    <CardHeader className="relative pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Pending Payments
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="relative">
                        <div className="text-3xl font-bold">USD {pendingPayments.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground mt-2">{pendingPayments > 0 ? "Awaiting payment" : "All clear"}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Project History Table */}
            <Card className="border-0 shadow-xl">
                <CardHeader>
                    <CardTitle className="text-xl">Project History</CardTitle>
                    <CardDescription>
                        Complete list of your freelance projects and payments
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead className="font-semibold">Date</TableHead>
                                    <TableHead className="font-semibold">Client</TableHead>
                                    <TableHead className="font-semibold">Project</TableHead>
                                    <TableHead className="text-right font-semibold">Amount (USD)</TableHead>
                                    <TableHead className="text-right font-semibold">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fetchLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12">
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                                        </TableCell>
                                    </TableRow>
                                ) : freelanceProjects.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                                            <div className="flex flex-col items-center gap-2">
                                                <Briefcase className="h-12 w-12 opacity-20" />
                                                <p className="text-lg font-medium">No freelance projects yet</p>
                                                <p className="text-sm">Click "Add Project" to record your first freelance work</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    freelanceProjects.map((project) => (
                                        <TableRow key={project.id} className="hover:bg-muted/50 transition-colors">
                                            <TableCell className="font-medium">
                                                {project.date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </TableCell>
                                            <TableCell>{project.client}</TableCell>
                                            <TableCell>{project.project}</TableCell>
                                            <TableCell className="text-right font-semibold text-lg">
                                                USD {project.amount.toLocaleString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Badge className={
                                                        project.status === 'paid' ? 'bg-green-500/10 text-green-700 hover:bg-green-500/20' :
                                                        project.status === 'pending' ? 'bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20' :
                                                        'bg-blue-500/10 text-blue-700 hover:bg-blue-500/20'
                                                    }>
                                                        {project.status === 'paid' ? '✅ Paid' :
                                                            project.status === 'pending' ? '⏳ Pending' :
                                                            '📄 Invoiced'}
                                                    </Badge>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem onClick={() => handleEdit(project)}>
                                                                <Pencil className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                onClick={() => setDeleteId(project.id)}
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
                            This action cannot be undone. This will permanently delete this freelance project.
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
