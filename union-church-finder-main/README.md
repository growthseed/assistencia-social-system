# 🤝 Bom Samaritano - Sistema de Assistência Social

Sistema de gestão de relatórios, missões e voluntários da Assistência Social da Igreja Adventista do Sétimo Dia Movimento de Reforma (IASDMR).

![Bom Samaritano](public/images/logo-assistencia-social.png)

## 📋 Sobre o Projeto

O **Bom Samaritano** é uma plataforma completa para gerenciamento de atividades assistenciais, permitindo:

- 📊 **Relatórios Estatísticos** - Registro de atividades, atendimentos e ações sociais
- 💰 **Relatórios Financeiros** - Controle de receitas e despesas
- 🏥 **Gestão de Missões** - Planejamento e execução de missões de saúde
- 👥 **Cadastro de Voluntários** - Gestão completa de voluntários e profissionais
- 🏛️ **Hierarquia Organizacional** - Igrejas, Associações, Uniões

## 🚀 Tecnologias

- **Frontend:** React 18 + TypeScript + Vite
- **Estilização:** Tailwind CSS + shadcn/ui
- **Backend:** Supabase (PostgreSQL + Auth + Storage)
- **Gráficos:** Recharts
- **Formulários:** React Hook Form + Zod

## 📦 Instalação

```bash
# Clone o repositório
git clone https://github.com/growthseed/assistencia-social-system.git

# Entre na pasta
cd assistencia-social-system

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env

# Inicie o servidor de desenvolvimento
npm run dev
```

## 🔧 Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
```

## 📁 Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
│   ├── ui/             # Componentes shadcn/ui
│   ├── Header.tsx      # Navegação principal
│   └── ...
├── pages/              # Páginas da aplicação
│   ├── Index.tsx       # Página inicial pública
│   ├── Dashboard.tsx   # Dashboard principal
│   ├── missoes/        # Gestão de missões
│   ├── public/         # Páginas públicas (notícias, eventos)
│   └── ...
├── hooks/              # Custom hooks
├── integrations/       # Configurações do Supabase
└── lib/               # Utilitários
```

## 🎯 Funcionalidades Principais

### Gestão de Relatórios
- Relatórios estatísticos de atividades
- Relatórios financeiros (receitas/despesas)
- Dashboard com consolidações
- Exportação de dados

### Sistema de Missões
- Cadastro de missões de saúde
- Gestão de profissionais por especialidade
- Relatórios de atendimentos
- Controle de voluntários por missão

### Cadastro de Voluntários
- Formulário público em 7 etapas
- 80+ campos de informação
- Termo de voluntariado digital
- Gestão administrativa

### Páginas Públicas
- Site institucional
- Notícias e eventos
- Cadastro de voluntários
- Informações sobre missões

## 👥 Tipos de Usuários

| Papel | Permissões |
|-------|------------|
| **Admin** | Acesso total ao sistema |
| **União** | Gerencia associações vinculadas |
| **Associação** | Gerencia igrejas da região |
| **Igreja** | Cria relatórios e participa de missões |

## 📊 Banco de Dados

O sistema utiliza Supabase com as seguintes tabelas principais:

- `profiles` - Usuários do sistema
- `churches` - Igrejas cadastradas
- `statistical_reports` - Relatórios estatísticos
- `financial_reports` - Relatórios financeiros
- `missions` - Missões de saúde
- `volunteers` - Voluntários cadastrados
- `professions` - Profissões disponíveis
- `cms_*` - Conteúdo do site (banners, eventos, notícias)

## 🔐 Segurança

- Autenticação via Supabase Auth
- Row Level Security (RLS) em todas as tabelas
- Controle de acesso por hierarquia
- Validação de dados com Zod

## 📈 Sprints Concluídas

- ✅ **Sprint 1:** Estrutura base, autenticação, relatórios
- ✅ **Sprint 2:** Dashboard, hierarquia, aprovações
- ✅ **Sprint 3:** Sistema de missões, profissionais
- ✅ **Sprint 4:** Voluntários, CMS, páginas públicas

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é privado e de uso exclusivo da IASDMR.

## 📞 Contato

- **Organização:** Igreja Adventista do Sétimo Dia Movimento de Reforma
- **Projeto:** União Central Brasileira - Assistência Social

---

Desenvolvido com ❤️ para a comunidade IASDMR
