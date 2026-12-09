 🧠 LacerdIA

Uma plataforma de inteligência artificial conversacional completa, multimodal e segura. A LacerdIA permite que usuários conversem com a IA, enviem imagens, usem entrada de voz e mantenham um histórico de conversas salvo na nuvem.

✨ Funcionalidades

- 💬 **Chat em Tempo Real**: Respostas instantâneas usando a Groq API (modelos ultra-rápidos).
- 🖼️ **Multimodalidade**: Envie ou cole (`Ctrl+V`) imagens para que a IA possa analisá-las.
- 🎙️ **Entrada de Voz**: Fale com a IA usando a Web Speech API nativa do navegador.
- 🔐 **Autenticação**: Sistema de login e criação de conta com NextAuth.js.
- 📝 **Histórico de Conversas**: Salve, renomeie e exclua conversas (salvas no PostgreSQL via Prisma).
- 👤 **Modo Visitante**: Chat público protegido com Rate Limiting para evitar spam (Upstash Redis).
- 📋 **Exportação e Cópia**: Copie respostas com um clique ou exporte a conversa inteira em Markdown.
- 🎨 **UI/UX Avançada**: Tema escuro, responsivo, com Auto-scroll e renderização de Markdown/Blocos de código.

 Tecnologias Utilizadas

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/)
- **Inteligência Artificial**: [Vercel AI SDK](https://sdk.vercel.ai/docs) + [Groq API](https://groq.com/)
- **Banco de Dados**: [PostgreSQL (Neon)](https://neon.tech/) + [Prisma ORM](https://www.prisma.io/)
- **Autenticação**: [NextAuth.js](https://next-auth.js.org/)
- **Rate Limiting**: [Upstash Redis](https://upstash.com/)

🛠️ Como rodar o projeto localmente

### Pré-requisitos
Você vai precisar de:
- Node.js (versão 18+)
- Uma chave de API da [Groq](https://console.groq.com/)
- Um banco PostgreSQL (local ou [Neon](https://neon.tech/))
- Um banco Redis (local ou [Upstash](https://upstash.com/))

Passo a passo

1. Clone o repositório:
```bash
git clone https://github.com/raviiwr/Lacerdia.git
cd Lacerdia
