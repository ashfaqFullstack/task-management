"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { sendPasswordReset } from "@/app/lib/firebase/auth";
import Link from "next/link";

export default function ResetPasswordPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMessage(null);
        setError(null);
        setLoading(true);

        try {
            await sendPasswordReset(email);
            setMessage("Password reset email sent. Check your inbox.");
        } catch (err) {
            console.error(err);
            setError("Could not send reset email. Please check your address and try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-md rounded-2xl border p-8 shadow-lg">
                <h1 className="mb-6 text-3xl font-semibold">Reset Password</h1>
                <p className="mb-6 text-sm text-slate-600">
                    Enter your email address and we&apos;ll send a password reset link.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <label className="block">
                        <span className="text-sm font-medium">Email</span>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 w-full rounded-xl border px-3 py-2"
                            required
                        />
                    </label>

                    {message ? <p className="text-sm text-green-600">{message}</p> : null}
                    {error ? <p className="text-sm text-red-600">{error}</p> : null}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
                    >
                        {loading ? "Sending..." : "Send reset email"}
                    </button>
                </form>

                <p className="mt-6 text-sm text-slate-600">
                    Remember your password?{' '}
                    <Link href="/login" className="font-semibold text-slate-900 underline">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}
