"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", { email, password, redirect: false });

    if (res?.error) {
      setError("E-mail ou senha incorretos.");
      setLoading(false);
    } else {
      router.push("/chat");
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-[var(--color-bg)]">
      <div className="w-full max-w-md glass-panel p-10 rounded-2xl">
        <div className="text-center mb-10">
          <Link href="/" className="brand text-4xl">
            Lacer<span className="brand-ia">dIA</span>
          </Link>
          <p className="text-[var(--color-text-muted)] mt-3">Acesse sua conta</p>
        </div>

        {registered && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded-lg mb-6 text-sm text-center">
            Conta criada com sucesso!
          </div>
        )}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--color-text-muted)]">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#030705] border border-[var(--color-border)] rounded-xl px-4 py-3.5 focus:outline-none focus:border-[var(--color-emerald-500)] focus:shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all text-sm text-white"
              placeholder="seu@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5 text-[var(--color-text-muted)]">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#030705] border border-[var(--color-border)] rounded-xl px-4 py-3.5 focus:outline-none focus:border-[var(--color-emerald-500)] focus:shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all text-sm text-white"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={loading} className="w-full btn-primary mt-4 py-3">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="text-center text-sm text-[var(--color-text-muted)] mt-8">
          Não tem uma conta?{" "}
          <Link href="/register" className="text-[var(--color-emerald-400)] font-semibold hover:text-[var(--color-emerald-300)] transition-colors">
            Criar conta
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] text-white">Carregando...</div>}>
      <LoginForm />
    </Suspense>
  );
}