"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Briefcase, DollarSign, TrendingUp, Menu, CreditCard, LogOut, Mail, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Salary', href: '/salary', icon: Briefcase },
    { name: 'Freelance', href: '/freelance', icon: DollarSign },
    { name: 'Mutual Funds', href: '/mutual-funds', icon: TrendingUp },
    { name: 'Expenses', href: '/expenses', icon: CreditCard },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = React.useState(false);
    const [showVerificationBanner, setShowVerificationBanner] = React.useState(true);
    const { user, signOut, resendVerification } = useAuth();
    const [isResending, setIsResending] = React.useState(false);

    if (pathname.startsWith('/auth') || pathname.startsWith('/landing')) {
        return <div className="min-h-screen bg-background">{children}</div>;
    }

    return (
        <div className="min-h-screen bg-background flex">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 flex-col border-r bg-card">
                <div className="p-6 border-b">
                    <h1 className="text-2xl font-bold text-primary">BudgetTracker</h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link key={item.href} href={item.href}>
                            <span className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-md transition-colors font-medium",
                                pathname === item.href
                                    ? "bg-primary text-primary-foreground shadow-md"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}>
                                <item.icon className="w-5 h-5" />
                                {item.name}
                            </span>
                        </Link>
                    ))}
                </nav>
                <div className="p-4 border-t space-y-2">
                    <div className="flex items-center gap-3 px-4 py-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                            {user?.email?.[0].toUpperCase() || 'U'}
                        </div>
                        <div className="text-sm flex-1 overflow-hidden">
                            <p className="font-medium truncate">User</p>
                            <p className="text-xs text-muted-foreground truncate">{user?.email || 'user@example.com'}</p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        className="w-full gap-2"
                        onClick={signOut}
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </Button>
                </div>
            </aside>

            {/* Mobile Nav */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="md:hidden flex items-center justify-between p-4 border-b bg-card shrink-0">
                    <h1 className="text-xl font-bold text-primary">BudgetTracker</h1>
                    <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Menu className="w-6 h-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-64 p-0">
                            <div className="p-6 border-b">
                                <h1 className="text-2xl font-bold text-primary">BudgetTracker</h1>
                            </div>
                            <nav className="flex-1 p-4 space-y-2">
                                {navItems.map((item) => (
                                    <Link key={item.href} href={item.href} onClick={() => setIsMobileOpen(false)}>
                                        <span className={cn(
                                            "flex items-center gap-3 px-4 py-3 rounded-md transition-colors font-medium",
                                            pathname === item.href
                                                ? "bg-primary text-primary-foreground shadow-md"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )}>
                                            <item.icon className="w-5 h-5" />
                                            {item.name}
                                        </span>
                                    </Link>
                                ))}
                            </nav>
                        </SheetContent>
                    </Sheet>
                </header>

                <main className="flex-1 p-4 md:p-8 overflow-auto">
                    <div className="max-w-6xl mx-auto space-y-4">
                        {/* Email Verification Banner */}
                        {user && !user.emailVerified && showVerificationBanner && (
                            <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3 flex-1">
                                        <Mail className="h-4 w-4 text-yellow-600 mt-0.5" />
                                        <div className="flex-1">
                                            <AlertTitle className="text-yellow-800 dark:text-yellow-200">
                                                Email Verification Required
                                            </AlertTitle>
                                            <AlertDescription className="text-yellow-700 dark:text-yellow-300 mt-1">
                                                Please verify your email address ({user.email}) to access all features. 
                                                Check your inbox for the verification link.
                                            </AlertDescription>
                                            <div className="mt-3 flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={async () => {
                                                        setIsResending(true);
                                                        await resendVerification();
                                                        setIsResending(false);
                                                    }}
                                                    disabled={isResending}
                                                    className="border-yellow-600 text-yellow-700 hover:bg-yellow-100"
                                                >
                                                    {isResending ? (
                                                        <>
                                                            <Mail className="mr-2 h-3 w-3 animate-pulse" />
                                                            Sending...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Mail className="mr-2 h-3 w-3" />
                                                            Resend Email
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-yellow-600 hover:text-yellow-800"
                                        onClick={() => setShowVerificationBanner(false)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </Alert>
                        )}
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
