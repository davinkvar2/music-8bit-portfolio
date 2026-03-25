# Portfólio de Músicas 8-bit - TODO

## Design & Banco de Dados
- [x] Definir paleta de cores retrô (navy, verde limão neon, ciano, magenta, amarelo)
- [x] Criar esquema de banco de dados (músicas, avaliações, mensagens de contato)
- [x] Implementar tipografia pixel art/arcade

## Layout & Navegação
- [x] Criar layout principal com navegação
- [x] Implementar hero section com apresentação
- [x] Desenvolver componentes visuais pixel art (pixels flutuantes, bordas geométricas)
- [x] Criar seção de informações do criador (bio, e-mail, redes sociais)

## Galeria & Player de Áudio
- [x] Implementar galeria de músicas com cards
- [x] Desenvolver player de áudio integrado
- [x] Integrar armazenamento S3 para arquivos de áudio
- [x] Exibir informações de cada trilha (título, descrição, tags)
- [ ] Implementar lista de reprodução/playlist

## Sistema de Avaliação
- [x] Criar componente de avaliação por estrelas
- [x] Implementar lógica de salvamento de avaliações no banco
- [x] Exibir média de avaliações por música
- [x] Validar avaliações duplicadas por visitante

## Formulário de Contato
- [x] Criar formulário de contato com validação
- [x] Implementar salvamento de mensagens no banco
- [x] Configurar notificações por e-mail para o proprietário
- [x] Exibir confirmação de envio ao visitante

## Painel Administrativo
- [x] Criar interface de login simples (e-mail + senha)
- [x] Implementar dashboard administrativo refatorado
- [x] Funcionalidade de upload de músicas com drag-and-drop
- [ ] Funcionalidade de editar informações de músicas
- [x] Funcionalidade de deletar músicas
- [x] Funcionalidade de visualizar mensagens de contato
- [x] Funcionalidade de visualizar avaliações das músicas
- [ ] Gerenciamento de informações do perfil (bio, redes sociais)

## Autenticação & Segurança
- [x] Remover autenticação OAuth Manus
- [x] Implementar autenticação simples (e-mail + senha)
- [x] Criar tabela de admin com credenciais
- [x] Implementar hashing de senha com bcrypt
- [x] Proteger rotas administrativas
- [x] Validar permissões de acesso ao painel

## Notificações & E-mail
- [x] Configurar sistema de notificações por e-mail
- [x] Enviar e-mail quando nova mensagem de contato chegar
- [ ] Enviar confirmação de contato ao visitante (opcional)

## Testes & Qualidade
- [x] Escrever testes unitários (vitest)
- [ ] Testar fluxo de upload de músicas
- [ ] Testar sistema de avaliações
- [ ] Testar formulário de contato
- [ ] Testar autenticação e acesso ao painel

## Deploy & Entrega
- [ ] Revisar design visual e usabilidade
- [ ] Testar em diferentes navegadores
- [ ] Criar checkpoint final
- [ ] Entregar site ao usuário
