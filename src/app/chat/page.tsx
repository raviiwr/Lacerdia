"use client";

import dynamic from "next/dynamic";

const ChatContent = dynamic(() => import("./ChatUI"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center bg-[var(--color-bg)] text-[var(--color-text)]">
      Carregando...
    </div>
  ),
});

export default function ChatPage() {
  return <ChatContent />;
}