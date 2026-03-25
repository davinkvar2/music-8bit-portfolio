# Sistema de Autenticação e Acesso - 8-BIT ARCADE BEATS

## 🔐 Como Funciona o Acesso

O seu site utiliza um **sistema de autenticação baseado em OAuth Manus** com controle de acesso por **roles (papéis)** de usuário. Isso garante que **apenas você, como administrador, possa fazer upload e gerenciar músicas**.

---

## 👥 Dois Tipos de Usuários

### 1. **Visitante (Público)**
- Pode **visualizar** a galeria de músicas
- Pode **ouvir** as trilhas de áudio
- Pode **avaliar** as músicas (deixar estrelas)
- Pode **enviar mensagens** através do formulário de contato
- **NÃO pode** acessar o painel administrativo
- **NÃO pode** fazer upload de músicas

### 2. **Administrador (Você)**
- Tem acesso a **todas as funcionalidades públicas**
- Pode **acessar o painel administrativo** (/admin)
- Pode **fazer upload de novas músicas**
- Pode **editar informações** das músicas
- Pode **deletar músicas**
- Pode **visualizar todas as mensagens** de contato
- Pode **visualizar todas as avaliações** das músicas
- Recebe **notificações por e-mail** quando visitantes enviam mensagens ou avaliam

---

## 🔑 Como Você Acessa como Administrador

### Passo 1: Acesse o Painel Admin
1. Clique no botão **"ADMIN"** no canto superior direito da página (só aparece quando você está logado como admin)
2. Ou acesse diretamente: `https://seu-site.manus.space/admin`

### Passo 2: Login com Manus OAuth
- Se você **não estiver logado**, será redirecionado para a página de login do Manus
- Você fará login com suas credenciais Manus (e-mail e senha)
- Após o login, um **cookie de sessão seguro** será criado no seu navegador

### Passo 3: Verificação de Permissões
- O sistema verifica automaticamente se você é o **proprietário do site** (baseado no seu `openId` do Manus)
- Se você for o proprietário, seu `role` é automaticamente definido como **"admin"**
- Se você não for o proprietário, receberá a mensagem **"ACESSO NEGADO"**

---

## 🛡️ Segurança da Autenticação

### O que Protege Seu Painel Admin

1. **OAuth Manus**: Você faz login através do sistema seguro do Manus
2. **Role-Based Access Control (RBAC)**: Cada usuário tem um `role` (admin ou user)
3. **Verificação no Backend**: Toda ação administrativa é verificada no servidor
4. **Cookies Seguros**: A sessão é mantida através de cookies HTTP-only e criptografados

### Fluxo de Segurança

```
Visitante tenta acessar /admin
         ↓
Sistema verifica se está logado
         ↓
Se não está logado → Redireciona para login Manus
         ↓
Se está logado → Verifica se role === "admin"
         ↓
Se role !== "admin" → Exibe "ACESSO NEGADO"
         ↓
Se role === "admin" → Carrega painel administrativo
```

---

## 📝 Procedimentos Protegidos (Backend)

Todas essas operações verificam se você é admin **no servidor**:

| Operação | Acesso | Proteção |
|----------|--------|----------|
| Listar músicas | Público | Nenhuma (qualquer um pode ver) |
| Criar música | Admin | ✅ Verificado no servidor |
| Editar música | Admin | ✅ Verificado no servidor |
| Deletar música | Admin | ✅ Verificado no servidor |
| Listar mensagens | Admin | ✅ Verificado no servidor |
| Listar avaliações | Público | Nenhuma (qualquer um pode ver) |
| Criar avaliação | Público | Nenhuma (qualquer um pode avaliar) |
| Enviar mensagem | Público | Nenhuma (qualquer um pode enviar) |

---

## 🔄 Fluxo Completo de Upload de Música

### Como Você Faz Upload (Admin)

1. **Acessa o Painel Admin** (`/admin`)
2. **Clica em "+ ADICIONAR MÚSICA"**
3. **Preenche o formulário**:
   - Título da música
   - Descrição
   - Tags (separadas por vírgula)
   - Arquivo de áudio (MP3)
   - Imagem de capa (PNG/JPG)
4. **Clica em "ENVIAR"**
5. **Sistema valida**:
   - Verifica se você é admin ✅
   - Faz upload do áudio para S3 ✅
   - Faz upload da imagem para S3 ✅
   - Salva informações no banco de dados ✅
6. **Música aparece na galeria** para todos os visitantes

### Como Um Visitante NÃO Consegue Fazer Upload

1. Visitante acessa `/admin`
2. Sistema verifica: "Você está logado?" → Não
3. Redireciona para página de login
4. Visitante faz login com sua conta (não é admin)
5. Sistema verifica: "Seu role é admin?" → Não
6. Exibe: **"ACESSO NEGADO - Você não tem permissão para acessar esta página"**

---

## 🔔 Notificações por E-mail

Quando um visitante interage com o site, **você recebe notificações**:

### Notificações que Você Recebe

1. **Nova Mensagem de Contato**
   - Quem enviou
   - Assunto
   - Conteúdo da mensagem
   - E-mail do visitante para responder

2. **Nova Avaliação**
   - Qual música foi avaliada
   - Quantas estrelas recebeu
   - Comentário do visitante (se houver)

---

## 🔐 Informações Técnicas (Para Referência)

### Estrutura de Usuário no Banco de Dados

```typescript
{
  id: 1,                           // ID único no banco
  openId: "seu-id-manus",          // ID único do Manus (imutável)
  email: "seu@email.com",          // Seu e-mail
  name: "Seu Nome",                // Seu nome
  role: "admin",                   // "admin" ou "user"
  loginMethod: "manus",            // Método de login
  createdAt: "2026-03-24...",      // Quando criou conta
  lastSignedIn: "2026-03-24...",   // Último acesso
}
```

### Como o Sistema Identifica Você como Admin

```typescript
// No arquivo server/db.ts
if (user.openId === ENV.ownerOpenId) {
  // Você é o proprietário do site
  user.role = 'admin'  // Automaticamente definido como admin
}
```

---

## ⚙️ Configuração do Proprietário

Quando o site foi criado, o sistema salvou automaticamente:

- **OWNER_OPEN_ID**: Seu ID único do Manus
- **OWNER_NAME**: Seu nome

Qualquer pessoa que fizer login com esse ID do Manus será reconhecida como **administrador**.

---

## 🚀 Próximas Ações

Para começar a usar o painel admin:

1. **Acesse**: `https://seu-site.manus.space/admin`
2. **Faça login** com sua conta Manus
3. **Clique em "+ ADICIONAR MÚSICA"**
4. **Faça upload** de suas trilhas 8-bit
5. **Visualize** as mensagens de contato e avaliações

---

## ❓ Dúvidas Comuns

**P: E se eu quiser adicionar outro administrador?**
R: Atualmente, apenas você (proprietário) é admin. Para adicionar mais admins, seria necessário modificar o banco de dados manualmente ou implementar uma interface de gerenciamento de usuários.

**P: Posso fazer logout?**
R: Sim! Quando você faz logout, o cookie de sessão é deletado e você volta a ser um visitante comum.

**P: E se alguém descobrir minha senha do Manus?**
R: A segurança é gerenciada pelo Manus. Se sua conta for comprometida, mude sua senha no Manus e faça logout de todas as sessões.

**P: Quanto tempo a sessão dura?**
R: A sessão é mantida enquanto você não fechar o navegador ou fazer logout explicitamente.

---

## 📞 Suporte

Se tiver dúvidas sobre autenticação ou acesso, entre em contato através do formulário de contato do site!
