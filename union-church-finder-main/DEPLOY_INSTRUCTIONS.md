# 🚀 Instruções de Deploy - Bom Samaritano

## Passo 1: Configurar Git (se ainda não configurado)

```bash
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
```

## Passo 2: Inicializar repositório e fazer push

Abra o terminal/PowerShell na pasta do projeto e execute:

```bash
# Navegar para a pasta do projeto
cd "C:\Users\EFEITO DIGITAL\union-church-finder-main"

# Inicializar Git (se ainda não existir)
git init

# Adicionar remote (se ainda não existir)
git remote add origin https://github.com/growthseed/assistencia-social-system.git

# Verificar se o remote existe
git remote -v

# Adicionar todos os arquivos
git add .

# Criar commit
git commit -m "feat: Sistema Bom Samaritano completo - Sprint 4

✅ Funcionalidades implementadas:
- Sistema de autenticação e perfis
- Relatórios estatísticos e financeiros
- Dashboard com consolidações
- Sistema completo de missões
- Gestão de profissionais e atendimentos
- Cadastro público de voluntários (7 etapas)
- Gestão administrativa de voluntários
- Sistema CMS (banners, eventos, notícias)
- Páginas públicas (home, notícias, eventos)
- Hierarquia: União > Associação > Igreja

🔧 Tecnologias:
- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL + Auth)
- React Hook Form + Zod

📊 Banco de dados:
- 20+ tabelas com RLS
- Views otimizadas para relatórios
- Funções SQL para consolidações"

# Fazer push para o GitHub
git branch -M main
git push -u origin main --force
```

## Passo 3: Deploy na Vercel

### Opção A: Via Interface Web

1. Acesse [vercel.com](https://vercel.com)
2. Faça login com sua conta GitHub
3. Clique em "Add New Project"
4. Selecione o repositório `assistencia-social-system`
5. Configure as variáveis de ambiente:
   - `VITE_SUPABASE_URL` = sua URL do Supabase
   - `VITE_SUPABASE_ANON_KEY` = sua chave anônima
6. Clique em "Deploy"

### Opção B: Via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Fazer login
vercel login

# Deploy
vercel --prod
```

## Variáveis de Ambiente Necessárias

```env
VITE_SUPABASE_URL=https://seuprojetoid.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Verificar Deploy

Após o deploy, seu site estará disponível em:
- https://assistencia-social-system.vercel.app (ou domínio personalizado)

## Solução de Problemas

### Erro de autenticação GitHub
```bash
# Use token pessoal ou GitHub CLI
gh auth login
```

### Erro de build na Vercel
- Verifique se as variáveis de ambiente estão configuradas
- Verifique o log de build no dashboard da Vercel

### Erro de conexão Supabase
- Confirme que a URL e chave estão corretas
- Verifique se o projeto Supabase está ativo

---

📞 Suporte: Consulte a documentação ou entre em contato com a equipe de desenvolvimento.
