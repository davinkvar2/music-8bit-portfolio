# Guia de Deploy no Railway

## Pré-requisitos

1. Conta no Railway (você já tem)
2. Conta no GitHub
3. Git instalado localmente

## Passos para Deploy

### 1. Fazer Push para GitHub

```bash
git init
git add .
git commit -m "Initial commit: 8-bit music portfolio"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/music-8bit-portfolio.git
git push -u origin main
```

### 2. No Railway Dashboard

1. Acesse https://railway.app/dashboard
2. Clique em "+ New Project"
3. Selecione "Deploy from GitHub"
4. Conecte sua conta GitHub
5. Selecione o repositório `music-8bit-portfolio`
6. Railway detectará automaticamente que é um projeto Node.js

### 3. Configurar Variáveis de Ambiente

No Railway, vá para "Variables" e adicione:

```
DATABASE_URL=mysql://usuario:senha@host:porta/database
JWT_SECRET=sua_chave_secreta_aqui
NODE_ENV=production
```

### 4. Deploy Automático

Railway fará o deploy automaticamente quando você fazer push para o GitHub!

## URLs Importantes

- **Dashboard:** https://railway.app/dashboard
- **Documentação:** https://docs.railway.app
- **Suporte:** https://railway.app/support

## Troubleshooting

Se o deploy falhar:
1. Verifique os logs no Railway Dashboard
2. Certifique-se de que todas as variáveis de ambiente estão configuradas
3. Verifique se o banco de dados está acessível

## Próximos Passos

Após o deploy bem-sucedido:
1. Seu site estará disponível em um URL do Railway
2. Você pode conectar um domínio personalizado
3. Configure SSL automático (incluído no Railway)
