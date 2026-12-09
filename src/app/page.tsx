import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-[var(--color-bg)]">
      <div className="max-w-3xl w-full text-center space-y-10">
        
        <div className="w-24 h-24 rounded-3xl bg-[#06140d] border border-[var(--color-emerald-800)] flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(16,185,129,0.15)]">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-14 h-14">
            <g fill="#34d399" stroke="#34d399">
              <path d="M 50 50 m -5 0 a 5 5 0 1 1 10 0 a 10 10 0 1 1 -20 0 a 15 15 0 1 1 30 0" strokeWidth="6" fill="none" strokeLinecap="round"/>
              <path d="M 50 20 Q 45 30 50 35 Q 55 30 50 20 Z" />
              <path d="M 50 80 Q 45 70 50 65 Q 55 70 50 80 Z" />
              <path d="M 20 50 Q 30 45 35 50 Q 30 55 20 50 Z" />
              <path d="M 80 50 Q 70 45 65 50 Q 70 55 80 50 Z" />
            </g>
          </svg>
        </div>

        <div className="space-y-4">
          <h1 className="brand text-6xl md:text-8xl">
            Lacer<span className="brand-ia">dIA</span>
          </h1>
          <p className="text-[var(--color-text-muted)] text-xl md:text-2xl font-medium max-w-xl mx-auto">
            Converse com uma inteligência artificial moderna. Rápida, segura e feita para você.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4 pt-4">
          <Link href="/guest" className="btn-primary w-full md:w-auto text-center px-8 py-3.5 text-lg">
            Testar sem login
          </Link>
          <Link 
            href="/register" 
            className="px-8 py-3.5 w-full md:w-auto rounded-[var(--radius-lg)] bg-[var(--color-emerald-900)]/50 text-[var(--color-emerald-300)] font-bold border border-[var(--color-emerald-800)] hover:bg-[var(--color-emerald-900)] hover:border-[var(--color-emerald-500)] transition-all text-center text-lg"
          >
            Criar conta
          </Link>
        </div>

        <p className="text-xs text-[var(--color-text-muted)] pt-12 opacity-50 font-medium">
          LacerdIA · projeto de portfólio full stack
        </p>
      </div>
    </main>
  );
}