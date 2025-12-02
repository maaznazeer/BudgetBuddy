"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, TrendingUp, Briefcase, CreditCard, ArrowUpRight, ArrowDownRight, Plus, Wallet, Loader2 } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { collection, addDoc, query, where, orderBy, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function Dashboard() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const { user } = useAuth();

  // Form state
  const [type, setType] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");

  // Data state
  const [totalBalance, setTotalBalance] = useState(0);
  const [netWorth, setNetWorth] = useState(0);
  const [totalSalary, setTotalSalary] = useState(0);
  const [totalFreelance, setTotalFreelance] = useState(0);
  const [totalInvestments, setTotalInvestments] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [expenseCategoryData, setExpenseCategoryData] = useState<any[]>([]);
  const [incomeSourceData, setIncomeSourceData] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      setFetchLoading(true);

      // Fetch Salaries
      const salariesQuery = query(
        collection(db, "salaries"),
        where("userId", "==", user.uid)
      );
      const salariesSnapshot = await getDocs(salariesQuery);
      let salaryTotal = 0;
      const salaryTransactions: any[] = [];
      salariesSnapshot.forEach((doc) => {
        const data = doc.data();
        salaryTotal += data.amount;
        salaryTransactions.push({
          id: doc.id,
          type: "Salary",
          description: data.description,
          amount: data.amount,
          date: data.date.toDate(),
          icon: Briefcase,
          color: "text-blue-600",
          bgColor: "bg-blue-500/10"
        });
      });

      // Fetch Expenses
      const expensesQuery = query(
        collection(db, "expenses"),
        where("userId", "==", user.uid)
      );
      const expensesSnapshot = await getDocs(expensesQuery);
      let expensesTotal = 0;
      const expenseTransactions: any[] = [];
      expensesSnapshot.forEach((doc) => {
        const data = doc.data();
        expensesTotal += data.amount;
        expenseTransactions.push({
          id: doc.id,
          type: "Expense",
          description: data.description,
          amount: -data.amount,
          date: data.date.toDate(),
          icon: ArrowDownRight,
          color: "text-red-600",
          bgColor: "bg-red-500/10"
        });
      });

      // Fetch Freelance
      const freelanceQuery = query(
        collection(db, "freelance"),
        where("userId", "==", user.uid)
      );
      const freelanceSnapshot = await getDocs(freelanceQuery);
      let freelanceTotal = 0;
      const freelanceTransactions: any[] = [];
      freelanceSnapshot.forEach((doc) => {
        const data = doc.data();
        freelanceTotal += data.amount;
        freelanceTransactions.push({
          id: doc.id,
          type: "Freelance",
          description: data.project,
          amount: data.amount,
          date: data.date.toDate(),
          icon: DollarSign,
          color: "text-indigo-600",
          bgColor: "bg-indigo-500/10"
        });
      });

      // Fetch Investments
      const investmentsQuery = query(
        collection(db, "investments"),
        where("userId", "==", user.uid)
      );
      const investmentsSnapshot = await getDocs(investmentsQuery);
      let investmentsTotal = 0;
      investmentsSnapshot.forEach((doc) => {
        const data = doc.data();
        investmentsTotal += data.currentValue || data.invested;
      });

      // Combine and sort transactions
      const allTransactions = [...salaryTransactions, ...expenseTransactions, ...freelanceTransactions]
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .slice(0, 5);

      // Calculate totals
      const balance = salaryTotal + freelanceTotal - expensesTotal;
      const netWorthValue = investmentsTotal + freelanceTotal + salaryTotal - expensesTotal;

      // Prepare chart data - last 6 months
      const now = new Date();
      const monthlyData: { [key: string]: { income: number; expenses: number; month: string } } = {};
      
      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        monthlyData[monthKey] = { income: 0, expenses: 0, month: monthName };
      }

      // Aggregate salary data by month
      salariesSnapshot.forEach((doc) => {
        const data = doc.data();
        const date = data.date.toDate();
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].income += data.amount;
        }
      });

      // Aggregate freelance data by month
      freelanceSnapshot.forEach((doc) => {
        const data = doc.data();
        const date = data.date.toDate();
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].income += data.amount;
        }
      });

      // Aggregate expense data by month
      expensesSnapshot.forEach((doc) => {
        const data = doc.data();
        const date = data.date.toDate();
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].expenses += data.amount;
        }
      });

      const chartDataArray = Object.values(monthlyData);
      setChartData(chartDataArray);

      // Prepare expense category data
      const categoryTotals: { [key: string]: number } = {};
      expensesSnapshot.forEach((doc) => {
        const data = doc.data();
        const category = data.category || 'other';
        categoryTotals[category] = (categoryTotals[category] || 0) + data.amount;
      });

      const expenseCategoryArray = Object.entries(categoryTotals)
        .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
        .sort((a, b) => b.value - a.value);
      setExpenseCategoryData(expenseCategoryArray);

      // Prepare income source data
      const incomeSourceArray = [
        { name: 'Salary', value: salaryTotal, color: '#3b82f6' },
        { name: 'Freelance', value: freelanceTotal, color: '#6366f1' },
      ].filter(item => item.value > 0);
      setIncomeSourceData(incomeSourceArray);

      setTotalSalary(salaryTotal);
      setTotalFreelance(freelanceTotal);
      setTotalExpenses(expensesTotal);
      setTotalInvestments(investmentsTotal);
      setTotalBalance(balance);
      setNetWorth(netWorthValue);
      setRecentTransactions(allTransactions);

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("You must be logged in");
      return;
    }

    if (!type || !amount || !description || !date) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);

      const collectionName = type === "expense" ? "expenses" :
        type === "salary" ? "salaries" :
          type === "freelance" ? "freelance" : "investments";

      const docData: any = {
        amount: parseFloat(amount),
        description,
        date: Timestamp.fromDate(new Date(date)),
        userId: user.uid,
        createdAt: Timestamp.now()
      };

      // Add type-specific fields
      if (type === "expense") {
        docData.category = "other";
      } else if (type === "salary") {
        docData.company = "Quick Add";
        docData.status = "Received";
      } else if (type === "freelance") {
        docData.project = description;
        docData.client = "Quick Add";
        docData.status = "paid";
      } else if (type === "investment") {
        docData.fund = description;
        docData.invested = parseFloat(amount);
        docData.currentValue = parseFloat(amount);
        docData.category = "other";
      }

      await addDoc(collection(db, collectionName), docData);

      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} added successfully!`);

      // Reset form
      setType("");
      setAmount("");
      setDescription("");
      setDate("");
      setIsDialogOpen(false);

      // Refresh dashboard
      fetchDashboardData();
    } catch (error) {
      console.error("Error adding transaction:", error);
      toast.error("Failed to add transaction");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header with Gradient */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-2xl blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-2xl border bg-card/50 backdrop-blur-sm">
          <div>
            <h2 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Financial Dashboard
            </h2>
            <p className="text-muted-foreground mt-1">Track your income, expenses, and investments</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg hover:shadow-xl transition-all gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
                <Plus className="h-5 w-5" />
                Add Transaction
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle className="text-2xl">Add New Transaction</DialogTitle>
                  <DialogDescription>
                    Record a new income or expense transaction.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="type">Transaction Type</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="expense">💸 Expense</SelectItem>
                        <SelectItem value="salary">💼 Salary</SelectItem>
                        <SelectItem value="freelance">💰 Freelance</SelectItem>
                        <SelectItem value="investment">📈 Mutual Fund</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="amount">Amount (PKR)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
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
                      placeholder="e.g. Grocery shopping, Client payment"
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
                  <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Transaction
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Net Worth Card - Prominent */}
      <Card className="relative overflow-hidden border-2 border-primary/20 shadow-2xl hover:shadow-3xl transition-all duration-300 group">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-primary/15 to-purple-500/10" />
        <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
          <div>
            <CardTitle className="text-lg font-semibold text-foreground">Net Worth</CardTitle>
            <CardDescription className="mt-1">Total Assets - Expenses</CardDescription>
          </div>
          <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Wallet className="h-6 w-6 text-primary" />
          </div>
        </CardHeader>
        <CardContent className="relative">
          <div className="text-4xl font-bold text-primary mb-2">PKR {netWorth.toLocaleString()}</div>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="bg-green-500/10 text-green-700 px-2 py-1 rounded">Investments: PKR {totalInvestments.toLocaleString()}</span>
            <span className="bg-blue-500/10 text-blue-700 px-2 py-1 rounded">Salary: PKR {totalSalary.toLocaleString()}</span>
            <span className="bg-indigo-500/10 text-indigo-700 px-2 py-1 rounded">Freelance: USD {totalFreelance.toLocaleString()}</span>
            <span className="bg-red-500/10 text-red-700 px-2 py-1 rounded">Expenses: PKR {totalExpenses.toLocaleString()}</span>
          </div>
          <div className="mt-3 text-xs text-muted-foreground">
            <span className="font-medium">Formula:</span> Investments + Salary + Freelance - Expenses
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards with Gradients */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300 group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent" />
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Balance</CardTitle>
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <ArrowUpRight className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-primary">PKR {totalBalance.toLocaleString()}</div>
            <div className="flex items-center text-sm text-muted-foreground mt-2">
              <span className="font-medium">Income - Expenses</span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300 group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-blue-500/10 to-transparent" />
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Salary (Total)</CardTitle>
            <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Briefcase className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold">PKR {totalSalary.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground mt-2">
              All time earnings
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300 group">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-indigo-500/10 to-transparent" />
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Freelance</CardTitle>
            <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CreditCard className="h-5 w-5 text-indigo-600" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold">USD {totalFreelance.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground mt-2">
              Total projects
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300 group">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 via-green-500/10 to-transparent" />
          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Investments</CardTitle>
            <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold">PKR {totalInvestments.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground mt-2">
              Portfolio value
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Income vs Expenses Chart */}
        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">Income vs Expenses</CardTitle>
            <CardDescription>
              Monthly comparison over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ChartContainer
                config={{
                  income: {
                    label: "Income",
                    color: "#3b82f6",
                  },
                  expenses: {
                    label: "Expenses",
                    color: "#ef4444",
                  },
                }}
                className="h-[300px]"
              >
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="fillExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#3b82f6"
                    fill="url(#fillIncome)"
                    stackId="1"
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke="#ef4444"
                    fill="url(#fillExpenses)"
                    stackId="2"
                  />
                </AreaChart>
              </ChartContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <p>No data available yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense Categories Chart */}
        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">Expense Categories</CardTitle>
            <CardDescription>
              Breakdown by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            {expenseCategoryData.length > 0 ? (
              <ChartContainer
                config={expenseCategoryData.reduce((acc, item, index) => {
                  const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#06b6d4', '#f97316', '#6366f1', '#14b8a6'];
                  acc[item.name.toLowerCase()] = {
                    label: item.name,
                    color: colors[index % colors.length],
                  };
                  return acc;
                }, {} as any)}
                className="h-[300px]"
              >
                <PieChart>
                  <Pie
                    data={expenseCategoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expenseCategoryData.map((entry, index) => {
                      const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#06b6d4', '#f97316', '#6366f1', '#14b8a6'];
                      return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                    })}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                <p>No expense data available yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Income Sources Chart */}
      {incomeSourceData.length > 0 && (
        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl">Income Sources</CardTitle>
            <CardDescription>
              Breakdown of income by source
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={incomeSourceData.reduce((acc, item) => {
                acc[item.name.toLowerCase()] = {
                  label: item.name,
                  color: item.color,
                };
                return acc;
              }, {} as any)}
              className="h-[300px]"
            >
              <BarChart data={incomeSourceData}>
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#3b82f6" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <Card className="border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl">Recent Activity</CardTitle>
          <CardDescription>
            Latest transactions across all accounts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <div className="flex items-center justify-center h-[200px] text-muted-foreground">
              <div className="text-center">
                <p className="text-lg font-medium">No transactions yet</p>
                <p className="text-sm mt-2">Click "Add Transaction" to get started</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {recentTransactions.map((transaction) => {
                const Icon = transaction.icon;
                return (
                  <div key={transaction.id} className="flex items-center group cursor-pointer hover:bg-muted/50 p-3 rounded-lg transition-colors">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${transaction.bgColor} flex items-center justify-center ${transaction.color} group-hover:scale-110 transition-transform`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="ml-4 space-y-1 flex-1">
                      <p className="text-sm font-medium leading-none">{transaction.type}</p>
                      <p className="text-sm text-muted-foreground">
                        {transaction.description}
                      </p>
                    </div>
                    <div className={`font-semibold ${transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {transaction.amount > 0 ? '+' : ''}PKR {Math.abs(transaction.amount).toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

