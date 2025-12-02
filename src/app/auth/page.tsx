"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Mail, CheckCircle2, AlertCircle, Wallet, Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface PasswordValidation {
    minLength: boolean;
    hasUpperCase: boolean;
    hasLowerCase: boolean;
    hasNumber: boolean;
    hasSpecialChar: boolean;
}

export default function AuthPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [passwordValidation, setPasswordValidation] = useState<PasswordValidation>({
        minLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false,
    });
    const [verificationSent, setVerificationSent] = useState(false);
    const [verificationEmail, setVerificationEmail] = useState("");
    const [showResend, setShowResend] = useState(false);
    const router = useRouter();

    // Password validation function
    const validatePassword = (pwd: string): PasswordValidation => {
        return {
            minLength: pwd.length >= 8,
            hasUpperCase: /[A-Z]/.test(pwd),
            hasLowerCase: /[a-z]/.test(pwd),
            hasNumber: /[0-9]/.test(pwd),
            hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd),
        };
    };

    // Check if password is valid
    const isPasswordValid = (): boolean => {
        return Object.values(passwordValidation).every(Boolean);
    };

    // Get password strength
    const getPasswordStrength = (): { strength: string; color: string; percentage: number } => {
        const validCount = Object.values(passwordValidation).filter(Boolean).length;
        const total = Object.keys(passwordValidation).length;
        const percentage = (validCount / total) * 100;

        if (percentage < 40) {
            return { strength: "Weak", color: "bg-red-500", percentage };
        } else if (percentage < 80) {
            return { strength: "Medium", color: "bg-yellow-500", percentage };
        } else {
            return { strength: "Strong", color: "bg-green-500", percentage };
        }
    };

    // Handle password change
    const handlePasswordChange = (value: string) => {
        setPassword(value);
        setPasswordValidation(validatePassword(value));
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // Check if email is verified
            if (!user.emailVerified) {
                toast.error("Please verify your email before logging in. Check your inbox for the verification link.");
                await auth.signOut();
                setShowResend(true);
                setVerificationEmail(email);
                return;
            }
            
            router.push("/dashboard");
            toast.success("Logged in successfully!");
        } catch (error: any) {
            console.error(error);
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                toast.error("Invalid email or password. Please try again.");
            } else if (error.code === 'auth/invalid-email') {
                toast.error("Invalid email address.");
            } else {
                toast.error("Failed to login. Please check your credentials.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            // Validate password
            if (!isPasswordValid()) {
                toast.error("Please meet all password requirements.");
                setIsLoading(false);
                return;
            }

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Send verification email
            await sendEmailVerification(user);
            
            // Sign out the user until they verify their email
            await auth.signOut();
            
            setVerificationSent(true);
            setVerificationEmail(email);
            toast.success("Account created! Please check your email to verify your account.");
        } catch (error: any) {
            console.error(error);
            if (error.code === 'auth/email-already-in-use') {
                toast.error("This email is already registered. Please login instead.");
            } else if (error.code === 'auth/invalid-email') {
                toast.error("Invalid email address.");
            } else if (error.code === 'auth/weak-password') {
                toast.error("Password is too weak. Please use a stronger password.");
            } else {
                toast.error("Failed to sign up. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendVerification = async () => {
        if (!verificationEmail || !password) {
            toast.error("Please sign up again to resend verification email.");
            setVerificationSent(false);
            return;
        }

        setIsLoading(true);
        try {
            // Try to sign in to get the user, then send verification
            const userCredential = await signInWithEmailAndPassword(auth, verificationEmail, password);
            const user = userCredential.user;
            
            if (user.emailVerified) {
                toast.success("Your email is already verified! You can now login.");
                setVerificationSent(false);
                await auth.signOut();
                return;
            }
            
            await sendEmailVerification(user);
            await auth.signOut();
            toast.success("Verification email sent! Please check your inbox.");
        } catch (error: any) {
            console.error("Error resending verification:", error);
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                toast.error("Could not verify credentials. Please try signing up again.");
                setVerificationSent(false);
            } else {
                toast.error("Failed to resend verification email. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative w-full max-w-md z-10">
                <Card className="border-2 shadow-2xl bg-card/80 backdrop-blur-sm">
                    <CardHeader className="space-y-4 pb-6">
                        <div className="flex flex-col items-center space-y-2">
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-2 shadow-lg">
                                <Wallet className="h-8 w-8 text-primary-foreground" />
                            </div>
                            <CardTitle className="text-3xl font-bold text-center bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                                Budget Tracker
                            </CardTitle>
                            <CardDescription className="text-center text-base">
                                Welcome back! Sign in to continue or create a new account
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {verificationSent ? (
                        <div className="space-y-4">
                            <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
                                <Mail className="h-5 w-5 text-green-600" />
                                <AlertTitle className="text-green-800 dark:text-green-200 text-lg">Verification Email Sent!</AlertTitle>
                                <AlertDescription className="text-green-700 dark:text-green-300 mt-2">
                                    We've sent a verification link to <strong className="font-semibold">{verificationEmail}</strong>. 
                                    Please check your inbox and click the link to verify your account.
                                </AlertDescription>
                            </Alert>
                            
                            <div className="space-y-2">
                                <p className="text-sm text-muted-foreground">
                                    Didn't receive the email? Check your spam folder or click below to resend.
                                </p>
                                <Button 
                                    onClick={handleResendVerification} 
                                    variant="outline" 
                                    className="w-full h-11 border-2"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Mail className="mr-2 h-4 w-4" />
                                            Resend Verification Email
                                        </>
                                    )}
                                </Button>
                            </div>
                            
                            <div className="pt-4 border-t">
                                <Button 
                                    onClick={() => {
                                        setVerificationSent(false);
                                        setShowResend(false);
                                        setEmail("");
                                        setPassword("");
                                    }} 
                                    variant="ghost" 
                                    className="w-full"
                                >
                                    Back to Login
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Tabs defaultValue="login" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 mb-4">
                                <TabsTrigger value="login">Login</TabsTrigger>
                                <TabsTrigger value="signup">Sign Up</TabsTrigger>
                            </TabsList>

                        <TabsContent value="login" className="space-y-6">
                            <form onSubmit={handleLogin} className="space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="you@example.com"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="h-11 text-base"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Enter your password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="h-11 text-base"
                                    />
                                </div>
                                <Button 
                                    className="w-full h-11 text-base bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-md hover:shadow-lg transition-all" 
                                    type="submit" 
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Signing in...
                                        </>
                                    ) : (
                                        "Sign In"
                                    )}
                                </Button>
                            </form>
                        </TabsContent>

                        <TabsContent value="signup" className="space-y-6">
                            <form onSubmit={handleSignup} className="space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="signup-email" className="text-sm font-medium">Email Address</Label>
                                    <Input
                                        id="signup-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="h-11 text-base"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="signup-password" className="text-sm font-medium">Password</Label>
                                    <div className="relative">
                                        <Input
                                            id="signup-password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Create a strong password"
                                            required
                                            value={password}
                                            onChange={(e) => handlePasswordChange(e.target.value)}
                                            className="h-11 text-base pr-10"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-0 top-0 h-11 w-10 hover:bg-transparent"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-muted-foreground" />
                                            )}
                                        </Button>
                                    </div>
                                    
                                    {/* Password Strength Indicator */}
                                    {password && (
                                        <div className="space-y-2 mt-3">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="text-muted-foreground">Password Strength:</span>
                                                <span className={`font-medium ${
                                                    getPasswordStrength().strength === "Weak" ? "text-red-500" :
                                                    getPasswordStrength().strength === "Medium" ? "text-yellow-500" :
                                                    "text-green-500"
                                                }`}>
                                                    {getPasswordStrength().strength}
                                                </span>
                                            </div>
                                            <div className="w-full bg-muted rounded-full h-2">
                                                <div
                                                    className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrength().color}`}
                                                    style={{ width: `${getPasswordStrength().percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Password Requirements */}
                                    <div className="space-y-1.5 mt-3 p-3 bg-muted/50 rounded-md border">
                                        <p className="text-xs font-medium text-foreground mb-2">Password Requirements:</p>
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2 text-xs">
                                                {passwordValidation.minLength ? (
                                                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                                ) : (
                                                    <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                                                )}
                                                <span className={passwordValidation.minLength ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                                    At least 8 characters
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs">
                                                {passwordValidation.hasUpperCase ? (
                                                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                                ) : (
                                                    <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                                                )}
                                                <span className={passwordValidation.hasUpperCase ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                                    One uppercase letter (A-Z)
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs">
                                                {passwordValidation.hasLowerCase ? (
                                                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                                ) : (
                                                    <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                                                )}
                                                <span className={passwordValidation.hasLowerCase ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                                    One lowercase letter (a-z)
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs">
                                                {passwordValidation.hasNumber ? (
                                                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                                ) : (
                                                    <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                                                )}
                                                <span className={passwordValidation.hasNumber ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                                    One number (0-9)
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs">
                                                {passwordValidation.hasSpecialChar ? (
                                                    <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                                                ) : (
                                                    <XCircle className="h-3.5 w-3.5 text-muted-foreground" />
                                                )}
                                                <span className={passwordValidation.hasSpecialChar ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                                    One special character (!@#$%^&*)
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <Button 
                                    className="w-full h-11 text-base bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-md hover:shadow-lg transition-all" 
                                    type="submit" 
                                    disabled={isLoading || !isPasswordValid()}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Creating account...
                                        </>
                                    ) : (
                                        "Create Account"
                                    )}
                                </Button>
                            </form>
                        </TabsContent>
                        </Tabs>
                        )}
                    </CardContent>
                    <CardFooter className="flex flex-col items-center space-y-4 pt-6 border-t">
                    <p className="text-xs text-muted-foreground text-center">
                        By continuing, you agree to our Terms of Service and Privacy Policy.
                    </p>
                    <Link 
                        href="/landing" 
                        className="text-sm text-primary hover:underline transition-colors"
                    >
                        ← Back to Home
                    </Link>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
