"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { sendPasswordReset } from "@/app/lib/supabase/auth";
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
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-700 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/80 shadow-2xl backdrop-blur-xl lg:flex-row lg:h-[680px]">
                <div className="relative hidden w-full flex-1 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(34,211,238,0.12),_transparent_28%)] p-10 lg:flex lg:flex-col lg:justify-center">
                    <div className="max-w-xl">
                        <span className="inline-flex rounded-full bg-cyan-400/10 px-4 py-2 text-sm uppercase tracking-[0.3em] text-cyan-300">Password help</span>
                        <h1 className="mt-8 text-4xl font-semibold text-white">Reset your account password</h1>
                        <p className="mt-4 text-slate-400">Enter your email and we’ll send a secure reset link, so you can regain access quickly.</p>
                    </div>
                    <div className="mt-10 space-y-4 text-sm text-slate-400">
                        <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
                            <p className="font-semibold text-slate-100">Safe recovery</p>
                            <p className="mt-2">We send a secure email so your account stays protected.</p>
                        </div>
                        <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
                            <p className="font-semibold text-slate-100">Easy to use</p>
                            <p className="mt-2">Reset your password in seconds and get back to your dashboard.</p>
                        </div>
                    </div>
                </div>

                <div className="flex w-full flex-1 flex-col justify-center px-8 py-10 sm:px-12 lg:px-14">
                    <div className="mx-auto w-full max-w-md">
                        <div className="mb-8">
                            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Forgot password</p>
                            <h2 className="mt-3 text-3xl font-semibold text-white">Reset your password</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-white/10 bg-slate-900/80 p-6 shadow-xl shadow-black/20">
                            <label className="block">
                                <span className="text-sm font-medium text-slate-300">Email</span>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-5 py-3 text-slate-100 outline-none transition focus:border-slate-500"
                                    placeholder="you@example.com"
                                    required
                                />
                            </label>

                            {message ? <p className="text-sm text-emerald-400">{message}</p> : null}
                            {error ? <p className="text-sm text-rose-400">{error}</p> : null}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-3xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01] disabled:opacity-60"
                            >
                                {loading ? "Sending email..." : "Send reset link"}
                            </button>
                        </form>

                        <p className="mt-6 text-sm text-slate-400">
                            Remembered your password?{' '}
                            <Link href="/login" className="font-semibold text-white hover:text-cyan-300">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
