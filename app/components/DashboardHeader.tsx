"use client";

interface DashboardHeaderProps {
    email: string;
    error: string | null;
    onLogout: () => Promise<void>;
}

export function DashboardHeader({ email, error, onLogout }: DashboardHeaderProps) {
    return (
        <div className="rounded-2xl border border-white/5 bg-white/[0.03] backdrop-blur-sm p-6 md:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#00d4aa] mb-2">
                        Taskmaster Pro
                    </p>
                    <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                    <p className="mt-1 text-slate-400 text-sm">
                        Welcome back,{" "}
                        <span className="text-slate-200">{email}</span>
                    </p>
                </div>
                <button
                    onClick={onLogout}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm font-medium
                               hover:border-red-500/50 hover:text-red-400 hover:bg-red-500/5 transition-all duration-200"
                >
                    Logout
                </button>
            </div>

            {error && (
                <div className="mt-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    {error}
                </div>
            )}
        </div>
    );
}