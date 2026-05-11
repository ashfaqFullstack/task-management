import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-4xl font-bold text-slate-900">Task Management</h1>
        <p className="mt-4 text-slate-600">
          Use email/password authentication to log in and manage your tasks.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/login"
            className="rounded-2xl bg-slate-900 px-6 py-3 text-center text-white transition hover:bg-slate-700"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-2xl border border-slate-900 px-6 py-3 text-center text-slate-900 transition hover:bg-slate-100"
          >
            Register
          </Link>
        </div>
      </div>
    </main>
  );
}
