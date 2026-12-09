"use client";

import { useState, useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from "@/components/CodeBlock";
import Link from "next/link";

export default function GuestChatUI() {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isScrolledUp, setIsScrolledUp] = useState(false);

  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { messages, sendMessage, stop, status, error, regenerate } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat/guest",
    })
  });

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100;
      setIsScrolledUp(!isAtBottom);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isScrolledUp) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, status, isScrolledUp]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.lang = 'pt-BR';
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput((prev) => prev ? prev + " " + transcript : transcript);
        };
        recognitionRef.current.onend = () => setIsListening(false);
      }
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch (e) { console.error(e); }
      } else {
        alert("Seu navegador não suporta entrada de voz.");
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    const pastedFiles: File[] = [];
    
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          pastedFiles.push(file);
        }
      }
    }
    
    if (pastedFiles.length > 0) {
      e.preventDefault();
      setFiles((prev) => [...prev, ...pastedFiles]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && files.length === 0) || isLoading) return;

    const dataTransfer = new DataTransfer();
    files.forEach((file) => dataTransfer.items.add(file));
    const fileList = dataTransfer.files.length > 0 ? dataTransfer.files : undefined;

    sendMessage(
      {
        text: input || "Analise o arquivo anexado.",
        files: fileList
      }
    );
    setInput("");
    setFiles([]);
  };

  const handleRegenerate = () => {
    if (isLoading) return;
    regenerate();
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExport = () => {
    if (messages.length === 0) return;
    const chatText = messages.map(m => {
      const text = m.parts?.map(part => part.type === 'text' ? part.text : null).join('') || '';
      return `### ${m.role === 'user' ? 'Você' : 'LacerdIA'}\n\n${text}\n\n---\n`;
    }).join('\n');
    const header = `# Histórico de Conversa - LacerdIA (Visitante)\nData: ${new Date().toLocaleString('pt-BR')}\n\n`;
    const blob = new Blob([header + chatText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conversa-visitante-${new Date().getTime()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const suggestions = [
    "Me dê ideias de nomes para um projeto de tecnologia.",
    "Como funciona a inteligência artificial generativa?",
    "Escreva um pequeno poema sobre o espaço.",
    "Qual a diferença entre Next.js e React?"
  ];

  return (
    <main className="flex-1 flex flex-col relative h-screen w-full max-w-4xl mx-auto border-x border-[var(--color-border)] bg-[var(--color-bg)]">
      
      <header className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg)] to-transparent">
        <div className="flex items-center gap-3">
          <Link href="/" className="brand text-xl hover:opacity-80 transition-opacity">
            Lacer<span className="brand-ia">dIA</span>
          </Link>
          <span className="text-[10px] uppercase tracking-wider font-bold bg-[#06140d] border border-[var(--color-emerald-800)] text-[var(--color-emerald-400)] px-2 py-0.5 rounded-full hidden sm:block">
            Modo Visitante
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          {messages.length > 0 && (
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 text-xs text-[var(--color-text-muted)] hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5" title="Exportar conversa">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
              Exportar
            </button>
          )}
          <Link href="/login" className="text-sm font-medium text-[var(--color-text-muted)] hover:text-white transition-colors px-2">
            Entrar
          </Link>
          <Link href="/register" className="text-sm font-semibold bg-[var(--color-emerald-500)] text-[#030705] px-4 py-2 rounded-lg hover:bg-[var(--color-emerald-400)] transition-all shadow-[0_0_15px_rgba(52,211,153,0.2)]">
            Criar Conta
          </Link>
        </div>
      </header>

      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 pb-48 pt-24">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 mt-10">
            <div className="w-16 h-16 rounded-2xl bg-[#06140d] border border-[var(--color-emerald-800)] flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.1)]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-10 h-10"><g fill="#34d399" stroke="#34d399"><path d="M 50 50 m -5 0 a 5 5 0 1 1 10 0 a 10 10 0 1 1 -20 0 a 15 15 0 1 1 30 0" strokeWidth="6" fill="none" strokeLinecap="round"/><path d="M 50 20 Q 45 30 50 35 Q 55 30 50 20 Z" /><path d="M 50 80 Q 45 70 50 65 Q 55 70 50 80 Z" /></g></svg>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">Olá! Como posso ajudar?</h2>
              <p className="text-[var(--color-text-muted)] max-w-sm mx-auto">Faça uma pergunta rápida sem precisar criar uma conta.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl mt-4 px-4">
              {suggestions.map((s, i) => (
                <button key={i} onClick={() => setInput(s)} className="p-4 text-left text-sm bg-[#06120c] border border-[var(--color-border)] rounded-xl hover:border-[var(--color-emerald-500)] hover:bg-[#0a1c12] transition-all text-[var(--color-text-muted)] hover:text-white">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, index) => {
            const messageText = m.parts?.map((part) => part.type === 'text' ? part.text : null).join('') || '';
            return (
              <div key={m.id} className={`flex gap-4 group ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role !== "user" && (
                  <div className="w-8 h-8 rounded-full bg-[#06140d] border border-[var(--color-emerald-500)] flex items-center justify-center flex-shrink-0 mt-1 shadow-[0_0_15px_rgba(52,211,153,0.2)]">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-5 h-5"><g fill="#34d399" stroke="#34d399"><path d="M 50 50 m -5 0 a 5 5 0 1 1 10 0 a 10 10 0 1 1 -20 0 a 15 15 0 1 1 30 0" strokeWidth="6" fill="none" strokeLinecap="round"/><path d="M 50 20 Q 45 30 50 35 Q 55 30 50 20 Z" /><path d="M 50 80 Q 45 70 50 65 Q 55 70 50 80 Z" /></g></svg>
                  </div>
                )}
                <div className={`relative max-w-[85%] px-5 py-4 rounded-2xl ${m.role === "user" ? "bg-gradient-to-br from-[#0a2416] to-[#06140d] border border-[#122f1f] text-white shadow-lg" : "bg-transparent text-[#ecfdf5]"}`}>
                  <div className="prose prose-invert prose-sm md:prose-base max-w-none break-words prose-p:leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ pre: CodeBlock, code: ({node, className, children, ...props}: any) => { const match = /language-(\w+)/.exec(className || ''); if (!match) return <code className="bg-[#06140d] px-1.5 py-0.5 rounded text-emerald-300 text-sm font-mono" {...props}>{children}</code>; return <code className={className} {...props}>{children}</code>; } }}>
                      {messageText}
                    </ReactMarkdown>
                  </div>
                  
                  <div className={`absolute ${m.role === 'user' ? '-left-12' : '-right-12'} top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1`}>
                    {m.role !== "user" && (
                      <>
                        <button onClick={() => handleCopy(messageText, m.id)} className="p-1.5 bg-[#06120c] border border-[var(--color-border)] rounded-md text-gray-400 hover:text-emerald-400" title="Copiar resposta">
                          {copiedId === m.id ? <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5 text-emerald-400"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" /></svg>}
                        </button>
                        {index === messages.length - 1 && (
                          <button onClick={handleRegenerate} className="p-1.5 bg-[#06120c] border border-[var(--color-border)] rounded-md text-gray-400 hover:text-emerald-400" title="Regenerar resposta">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-sm text-center">
            {error.message.includes("Muitas requisições") 
              ? "Você atingiu o limite de mensagens. Aguarde um minuto e tente novamente." 
              : `Erro na IA: ${error.message}`}
          </div>
        )}
        {isLoading && (
          <div className="flex gap-4 items-center">
            <div className="w-8 h-8 rounded-full bg-[#06140d] border border-[var(--color-emerald-500)] flex items-center justify-center flex-shrink-0 shadow-[0_0_15px_rgba(52,211,153,0.3)] animate-pulse"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className="w-5 h-5"><g fill="#34d399" stroke="#34d399"><path d="M 50 50 m -5 0 a 5 5 0 1 1 10 0 a 10 10 0 1 1 -20 0 a 15 15 0 1 1 30 0" strokeWidth="6" fill="none" strokeLinecap="round"/></g></svg></div>
            <div className="text-[var(--color-emerald-400)] text-sm font-medium animate-pulse tracking-wide">Processando...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {isScrolledUp && (
        <button 
          onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })} 
          className="absolute bottom-40 right-8 z-40 p-3 bg-[#06120c] border border-[var(--color-border)] rounded-full text-[var(--color-emerald-400)] shadow-2xl hover:bg-[#0a1c12] transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" /></svg>
        </button>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-[var(--color-bg)] via-[var(--color-bg)] to-transparent pt-10 pb-6 px-4 z-30">
        <div className="w-full max-w-4xl mx-auto">
          
          {files.length > 0 && (
            <div className="flex gap-2 p-3 bg-[#06120c] border border-[var(--color-border)] border-b-0 rounded-t-2xl mx-0 mb-0 overflow-x-auto">
              {files.map((file, idx) => (
                <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-[var(--color-emerald-500)] flex-shrink-0">
                  {file.type.startsWith('image/') ? (
                    <img src={URL.createObjectURL(file)} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#0a2416] text-emerald-400 text-xs p-1 text-center break-all">
                      {file.name}
                    </div>
                  )}
                  <button 
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))} 
                    className="absolute top-1 right-1 bg-black/60 rounded-full p-1 text-white hover:bg-red-500"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className={`relative flex items-end shadow-2xl bg-[#06120c] border border-[var(--color-border)] focus-within:border-[var(--color-emerald-500)] focus-within:shadow-[0_0_20px_rgba(16,185,129,0.15)] transition-all duration-300 ${files.length > 0 ? 'rounded-b-2xl rounded-t-none' : 'rounded-2xl'}`}>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              multiple 
              onChange={(e) => setFiles(Array.from(e.target.files || []))} 
            />
            
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute left-3 bottom-3 p-2.5 rounded-xl transition-all bg-[#122f1f] text-[var(--color-text-muted)] hover:text-white hover:bg-[#1a4230]"
              title="Anexar arquivo"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13" />
              </svg>
            </button>

            <textarea 
              ref={textareaRef} 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onPaste={handlePaste}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if ((input.trim() || files.length > 0) && !isLoading) { const form = e.currentTarget.form; if (form) form.requestSubmit(); } } }} 
              placeholder={isListening ? "Ouvindo..." : "Pergunte alguma coisa..."} 
              rows={1} 
              className="w-full bg-transparent pl-14 pr-28 py-4 focus:outline-none resize-none overflow-hidden min-h-[60px] max-h-[200px] text-white placeholder-[#2b4c3b]" 
            />
            
            <button
              type="button"
              onClick={toggleListening}
              className={`absolute right-14 bottom-3 p-2.5 rounded-xl transition-all ${
                isListening 
                  ? "bg-red-500/20 text-red-400 animate-pulse border border-red-500/50" 
                  : "bg-[#122f1f] text-[var(--color-text-muted)] hover:text-white hover:bg-[#1a4230]"
              }`}
              title={isListening ? "Parar de ouvir" : "Falar"}
            >
              {isListening ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" /><path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.751 6.751 0 0 1-6 6.709v2.291h3a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1 0-1.5h3v-2.291a6.751 6.751 0 0 1-6-6.709v-1.5A.75.75 0 0 1 6 10.5Z" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" /></svg>
              )}
            </button>

            {isLoading ? (
              <button type="button" onClick={() => stop()} className="absolute right-3 bottom-3 bg-red-500/20 text-red-400 p-2.5 rounded-xl hover:bg-red-500/30 transition-all border border-red-500/50" title="Parar geração">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path fillRule="evenodd" d="M4.5 7.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9Z" clipRule="evenodd" /></svg>
              </button>
            ) : (
              <button type="submit" disabled={(!input.trim() && files.length === 0)} className="absolute right-3 bottom-3 bg-[var(--color-emerald-400)] text-[#030705] p-2.5 rounded-xl hover:bg-[var(--color-emerald-300)] disabled:opacity-30 disabled:bg-[#122f1f] disabled:text-[#2b4c3b] transition-all shadow-[0_0_15px_rgba(52,211,153,0.4)]">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" /></svg>
              </button>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}