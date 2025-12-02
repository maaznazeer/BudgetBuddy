"use client"

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
    Wallet, 
    TrendingUp, 
    Shield, 
    Zap, 
    ArrowRight,
    Briefcase,
    DollarSign,
    CreditCard,
    Linkedin,
    Github
} from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
    const router = useRouter();
    const { user, loading } = useAuth();

    // Redirect authenticated users to dashboard
    useEffect(() => {
        if (!loading && user) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    // Show loading state while checking auth
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    // Don't render landing page if user is authenticated (will redirect)
    if (user) {
        return null;
    }

    const features = [
        {
            icon: Wallet,
            title: "Track Everything",
            description: "Monitor your salary, freelance income, investments, and expenses in one place."
        },
        {
            icon: TrendingUp,
            title: "Visual Analytics",
            description: "Beautiful charts and graphs to understand your financial trends at a glance."
        },
        {
            icon: Shield,
            title: "Secure & Private",
            description: "Your data is encrypted and protected. Only you have access to your information."
        },
        {
            icon: Zap,
            title: "Fast & Simple",
            description: "Quickly add transactions and get insights without the complexity."
        }
    ];

    const stats = [
        { label: "Track Income", icon: Briefcase, color: "text-blue-600" },
        { label: "Monitor Expenses", icon: CreditCard, color: "text-red-600" },
        { label: "Investments", icon: TrendingUp, color: "text-green-600" },
        { label: "Freelance Work", icon: DollarSign, color: "text-indigo-600" }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-3xl" />
                
                <div className="relative container mx-auto px-4 py-20 md:py-32">
                    <div className="max-w-4xl mx-auto text-center space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                            <Zap className="h-4 w-4" />
                            <span>Take Control of Your Finances</span>
                        </div>
                        
                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                            Smart Budget
                            <br />
                            <span className="bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent">
                                Tracking Made Simple
                            </span>
                        </h1>
                        
                        <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
                            Track your income, expenses, and investments all in one beautiful dashboard. 
                            Make smarter financial decisions with real-time insights.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-6">
                            <Button 
                                size="default"
                                className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-md hover:shadow-lg transition-all font-medium"
                                onClick={() => router.push('/auth')}
                            >
                                Get Started Free
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                            <Button 
                                size="default"
                                variant="outline"
                                className="px-6 py-2.5 border-2 hover:bg-primary/5"
                                onClick={() => router.push('/auth')}
                            >
                                Sign In
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="container mx-auto px-4 py-20">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">
                            Everything You Need
                        </h2>
                        <p className="text-xl text-muted-foreground">
                            Powerful features to manage your finances effectively
                        </p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <Card key={index} className="border-2 hover:border-primary/50 transition-all hover:shadow-xl group hover:-translate-y-1">
                                    <CardContent className="p-6">
                                        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mb-4 group-hover:from-primary/20 group-hover:to-primary/10 transition-all group-hover:scale-110">
                                            <Icon className="h-6 w-6 text-primary" />
                                        </div>
                                        <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">{feature.title}</h3>
                                        <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Stats Section */}
            <div className="bg-primary/5 py-20">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-12">
                            <h2 className="text-4xl md:text-5xl font-bold mb-4">
                                Track It All
                            </h2>
                            <p className="text-xl text-muted-foreground">
                                Comprehensive financial tracking in one place
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {stats.map((stat, index) => {
                                const Icon = stat.icon;
                                return (
                                    <Card key={index} className="text-center border-2 hover:border-primary/30 transition-all hover:shadow-lg group">
                                        <CardContent className="p-6">
                                            <div className="flex justify-center mb-3">
                                                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color.replace('text-', 'bg-')}/10 group-hover:scale-110 transition-transform`}>
                                                    <Icon className={`h-6 w-6 ${stat.color}`} />
                                                </div>
                                            </div>
                                            <p className="font-semibold text-sm">{stat.label}</p>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* CTA Section */}
            <div className="container mx-auto px-4 py-20">
                <div className="max-w-4xl mx-auto">
                    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent relative overflow-hidden">
                        <div className="absolute inset-0 bg-grid-slate-100/50 [mask-image:linear-gradient(0deg,transparent,white)] dark:bg-grid-slate-700/25" />
                        <CardContent className="p-12 text-center relative">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
                                <Zap className="h-3 w-3" />
                                <span>Start Your Journey Today</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                                Ready to Take Control?
                            </h2>
                            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                                Join thousands of users who are already managing their finances smarter. 
                                Get started in less than a minute.
                            </p>
                            <Button 
                                size="default"
                                className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-md hover:shadow-lg transition-all font-medium"
                                onClick={() => router.push('/auth')}
                            >
                                Start Tracking Now
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t bg-card/50 backdrop-blur-sm mt-20">
                <div className="container mx-auto px-4 py-12">
                    <div className="grid md:grid-cols-3 gap-8 mb-8">
                        {/* Brand Section */}
                        <div className="space-y-3">
                            <h3 className="text-2xl font-bold text-primary">BudgetTracker</h3>
                            <p className="text-sm text-muted-foreground max-w-xs">
                                Your personal finance companion. Track income, expenses, and investments all in one place.
                            </p>
                        </div>

                        {/* Quick Links */}
                        <div className="space-y-3">
                            <h4 className="font-semibold text-foreground">Quick Links</h4>
                            <div className="flex flex-col gap-2">
                                <Link href="/auth" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                                    Sign In
                                </Link>
                                <Link href="/auth" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                                    Sign Up
                                </Link>
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="space-y-3">
                            <h4 className="font-semibold text-foreground">Connect</h4>
                            <div className="flex flex-col gap-2">
                                <Link 
                                    href="https://www.linkedin.com/in/maaz-nazeer-672135231/" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                                >
                                    <Linkedin className="h-4 w-4 group-hover:scale-110 transition-transform" />
                                    <span>Muhammad Maaz</span>
                                </Link>
                                <Link 
                                    href="https://github.com/maaznazeer" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                                >
                                    <Github className="h-4 w-4 group-hover:scale-110 transition-transform" />
                                    <span>maaznazeer</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Bar */}
                    <div className="pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-sm text-muted-foreground">
                            © 2025 BudgetTracker. All rights reserved.
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>Built with</span>
                            <span className="text-red-500">❤️</span>
                            <span>by</span>
                            <Link 
                                href="https://www.linkedin.com/in/maaz-nazeer-672135231/" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline font-medium"
                            >
                                Muhammad Maaz
                            </Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
