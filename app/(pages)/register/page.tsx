"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { registerWithEmail } from "@/app/lib/supabase/auth";
import Link from "next/link";

export default function RegisterPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setLoading(true);

        try {
            const result = await registerWithEmail(email, password);

            if (result.user || result.session) {
                router.push("/dashboard");
            } else {
                setSuccessMessage("Registration successful! Please check your email and confirm your account.");
            }
        } catch (err) {
            setError("Failed to register. Try again with a valid email and password.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-700 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-5xl flex-col overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/80 shadow-2xl backdrop-blur-xl lg:flex-row lg:h-[720px]">
                <div className="relative hidden w-full flex-1 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.16),_transparent_43%),radial-gradient(circle_at_bottom_left,_rgba(168,85,247,0.14),_transparent_25%)] p-10 lg:flex lg:flex-col lg:justify-center">
                    <div className="max-w-xl">
                        <span className="inline-flex rounded-full bg-violet-400/10 px-4 py-2 text-sm uppercase tracking-[0.3em] text-violet-300">Join TaskMaster</span>
                        <h1 className="mt-8 text-4xl font-semibold text-white">Create your account instantly</h1>
                        <p className="mt-4 text-slate-400">Start organizing your projects, assigning tasks, and tracking progress in a polished dashboard.</p>
                    </div>
                    <div className="mt-10 grid gap-4 text-sm text-slate-400">
                        <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
                            <p className="font-semibold text-slate-100">Team collaboration</p>
                            <p className="mt-2">Invite members, assign tasks, and keep everyone aligned on project goals.</p>
                        </div>
                        <div className="rounded-3xl border border-white/5 bg-white/5 p-5">
                            <p className="font-semibold text-slate-100">Smooth onboarding</p>
                            <p className="mt-2">Register and start creating projects without any friction.</p>
                        </div>
                    </div>
                </div>

                <div className="flex w-full flex-1 flex-col justify-center px-8 py-10 sm:px-12 lg:px-14">
                    <div className="mx-auto w-full max-w-md">
                        <div className="mb-8">
                            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Create account</p>
                            <h2 className="mt-3 text-3xl font-semibold text-white">Sign up for TaskMaster</h2>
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
                            <label className="block">
                                <span className="text-sm font-medium text-slate-300">Password</span>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-5 py-3 text-slate-100 outline-none transition focus:border-slate-500"
                                    placeholder="Create a secure password"
                                    minLength={6}
                                    required
                                />
                            </label>

                            {successMessage ? <p className="text-sm text-emerald-400">{successMessage}</p> : null}
                            {error ? <p className="text-sm text-rose-400">{error}</p> : null}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-3xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition hover:scale-[1.01] disabled:opacity-60"
                            >
                                {loading ? "Creating account..." : "Create account"}
                            </button>
                        </form>

                        <p className="mt-6 text-sm text-slate-400">
                            Already have an account?{' '}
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
