"use client"

import { createContext, useContext, useEffect, useState } from "react";
import { User, onAuthStateChanged, signOut as firebaseSignOut, sendEmailVerification } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signOut: () => Promise<void>;
    resendVerification: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    signOut: async () => { },
    resendVerification: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // Reload user to get latest email verification status
                // This is important when user verifies email and comes back
                await user.reload();
                setUser(auth.currentUser);
            } else {
                setUser(null);
            }
            setLoading(false);

            // Redirect to auth if not logged in and not on auth/landing pages
            if (!user && !window.location.pathname.startsWith('/auth') && !window.location.pathname.startsWith('/landing')) {
                router.push('/landing');
            }
        });

        return () => unsubscribe();
    }, [router]);

    const signOut = async () => {
        await firebaseSignOut(auth);
        router.push('/auth');
    };

    const resendVerification = async () => {
        if (!user || !user.email) {
            toast.error("No user logged in");
            return;
        }

        if (user.emailVerified) {
            toast.info("Your email is already verified");
            return;
        }

        try {
            await sendEmailVerification(user);
            toast.success("Verification email sent! Please check your inbox.");
        } catch (error: any) {
            console.error("Error sending verification email:", error);
            toast.error("Failed to send verification email. Please try again.");
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signOut, resendVerification }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
