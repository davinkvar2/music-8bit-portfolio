# 📊 Análise de Melhores Práticas - Autenticação e Upload de Música

## 1. AUTENTICAÇÃO - MELHORES PRÁTICAS PESQUISADAS

### Fontes Analisadas:
- ✅ **web.dev** - Sign-in form best practices (Google Chrome DevTools)
- ✅ **OWASP Cheat Sheet Series** - Authentication Security Guidelines
- ✅ **Evil Martians** - HTML best practices for login & sign-up forms
- ✅ **LoginRadius** - Best Practices for Username and Password Authentication

---

## 2. FORMULÁRIO DE LOGIN - IMPLEMENTAÇÃO CORRETA

### ✅ HTML Semântico (Conforme web.dev + OWASP)

```html
<form id="login-form" method="POST" action="/api/login">
  <!-- Campo de E-mail -->
  <div class="form-group">
    <label for="email">E-MAIL</label>
    <input
      type="email"
      id="email"
      name="email"
      autocomplete="email"
      required
      placeholder="seu@email.com"
      aria-describedby="email-error"
    />
    <span id="email-error" role="alert"></span>
  </div>

  <!-- Campo de Senha -->
  <div class="form-group">
    <label for="password">SENHA</label>
    <div class="password-container">
      <input
        type="password"
        id="current-password"
        name="password"
        autocomplete="current-password"
        required
        placeholder="••••••••"
        aria-describedby="password-rules"
      />
      <!-- Toggle Show/Hide Password -->
      <button
        type="button"
        id="toggle-password"
        aria-label="Mostrar/Ocultar Senha"
        class="toggle-btn"
      >
        👁️
      </button>
    </div>
    <span id="password-rules" class="password-hint">
      Mínimo 8 caracteres
    </span>
  </div>

  <!-- Botão Submit -->
  <button type="submit" class="btn-login">
    ENTRAR
  </button>

  <!-- Mensagem de Erro -->
  <div id="login-error" role="alert" class="error-message"></div>
</form>
```

### 🔐 Validação JavaScript (Frontend)

```javascript
const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('current-password');
const toggleBtn = document.getElementById('toggle-password');
const errorDiv = document.getElementById('login-error');

// Toggle Show/Hide Password
toggleBtn.addEventListener('click', () => {
  const type = passwordInput.type === 'password' ? 'text' : 'password';
  passwordInput.type = type;
  toggleBtn.textContent = type === 'password' ? '👁️' : '🔒';
});

// Validação em Tempo Real
emailInput.addEventListener('blur', () => {
  if (!emailInput.validity.valid) {
    emailInput.setAttribute('aria-invalid', 'true');
  } else {
    emailInput.setAttribute('aria-invalid', 'false');
  }
});

// Validação ao Submeter
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorDiv.textContent = '';

  // Validação básica
  if (!emailInput.validity.valid) {
    errorDiv.textContent = 'E-mail inválido';
    return;
  }

  if (passwordInput.value.length < 8) {
    errorDiv.textContent = 'Senha deve ter no mínimo 8 caracteres';
    return;
  }

  // Enviar para servidor
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailInput.value,
        password: passwordInput.value,
      }),
    });

    if (response.ok) {
      window.location.href = '/admin';
    } else {
      const error = await response.json();
      errorDiv.textContent = error.message || 'Erro ao fazer login';
    }
  } catch (error) {
    errorDiv.textContent = 'Erro de conexão. Tente novamente.';
  }
});
```

### 🔒 Segurança no Backend (Conforme OWASP)

```typescript
import bcrypt from 'bcrypt';
import { z } from 'zod';

// Validação de entrada
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

// Procedimento de Login
export async function loginUser(email: string, password: string) {
  // 1. Buscar usuário no banco
  const user = await db.getUserByEmail(email);
  
  if (!user) {
    // ⚠️ NÃO revelar se email existe ou não (segurança)
    throw new Error('E-mail ou senha incorretos');
  }

  // 2. Comparar senhas com bcrypt (NUNCA compare strings diretamente!)
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  
  if (!isPasswordValid) {
    throw new Error('E-mail ou senha incorretos');
  }

  // 3. Criar sessão/token
  const session = await createSession(user.id);
  
  return session;
}

// Hashing de Senha (ao criar/alterar)
export async function hashPassword(password: string): Promise<string> {
  // Usar bcrypt com salt rounds = 12 (OWASP recomenda 10-12)
  return bcrypt.hash(password, 12);
}
```

### 📋 Checklist de Segurança (OWASP + web.dev)

- ✅ Usar `<form>` com `<label>` e `<button>`
- ✅ Campo de email com `type="email"` e `autocomplete="email"`
- ✅ Campo de senha com `type="password"` e `autocomplete="current-password"`
- ✅ Botão "Mostrar Senha" para melhor UX
- ✅ Validação HTML5 com `required`
- ✅ Validação JavaScript antes de enviar
- ✅ HTTPS obrigatório (nunca HTTP)
- ✅ Hashing de senha com bcrypt (salt rounds ≥ 12)
- ✅ Nunca armazenar senha em plain text
- ✅ Mensagens de erro genéricas ("E-mail ou senha incorretos")
- ✅ Rate limiting (máx 5 tentativas por IP em 15 minutos)
- ✅ Logging de tentativas de login falhadas
- ✅ CSRF protection com tokens

---

## 3. UPLOAD DE MÚSICA - MELHORES PRÁTICAS

### Fontes Analisadas:
- ✅ **Uploadcare** - Drag-and-Drop File Uploader Guide
- ✅ **UIKits** - Best Practices For File Upload Components
- ✅ **web.dev** - File Upload Best Practices

---

## 4. FORMULÁRIO DE UPLOAD - IMPLEMENTAÇÃO CORRETA

### ✅ HTML com Drag-and-Drop

```html
<form id="music-upload-form" enctype="multipart/form-data">
  <!-- Título da Música -->
  <div class="form-group">
    <label for="music-title">TÍTULO DA MÚSICA *</label>
    <input
      type="text"
      id="music-title"
      name="title"
      required
      placeholder="Ex: Boss Battle Theme"
      maxlength="100"
    />
  </div>

  <!-- Descrição -->
  <div class="form-group">
    <label for="music-description">DESCRIÇÃO</label>
    <textarea
      id="music-description"
      name="description"
      placeholder="Descreva sua música..."
      maxlength="500"
      rows="4"
    ></textarea>
  </div>

  <!-- Tags -->
  <div class="form-group">
    <label for="music-tags">TAGS (separadas por vírgula)</label>
    <input
      type="text"
      id="music-tags"
      name="tags"
      placeholder="retro, arcade, boss, 8-bit"
    />
  </div>

  <!-- Drag-and-Drop para Áudio -->
  <div class="form-group">
    <label>ARQUIVO DE ÁUDIO (MP3) *</label>
    <div id="audio-drop-area" class="drop-area">
      <div class="drop-content">
        <span class="drop-icon">🎵</span>
        <p>Arraste o arquivo aqui ou clique para selecionar</p>
        <p class="drop-hint">Máximo 50MB • Formato: MP3</p>
      </div>
      <input
        type="file"
        id="audio-input"
        name="audio"
        accept="audio/mpeg"
        required
        style="display: none"
      />
    </div>
    <!-- Preview de Áudio -->
    <div id="audio-preview" class="preview-container" style="display: none">
      <div class="preview-item">
        <span class="preview-icon">🎵</span>
        <div class="preview-info">
          <span id="audio-filename" class="preview-name"></span>
          <span id="audio-size" class="preview-size"></span>
        </div>
        <button type="button" class="remove-btn" data-input="audio">✕</button>
      </div>
    </div>
  </div>

  <!-- Drag-and-Drop para Imagem de Capa -->
  <div class="form-group">
    <label>IMAGEM DE CAPA (PNG/JPG)</label>
    <div id="image-drop-area" class="drop-area">
      <div class="drop-content">
        <span class="drop-icon">🖼️</span>
        <p>Arraste a imagem aqui ou clique para selecionar</p>
        <p class="drop-hint">Máximo 5MB • Formato: PNG ou JPG</p>
      </div>
      <input
        type="file"
        id="image-input"
        name="image"
        accept="image/png,image/jpeg"
        style="display: none"
      />
    </div>
    <!-- Preview de Imagem -->
    <div id="image-preview" class="preview-container" style="display: none">
      <div class="preview-item">
        <img id="image-thumbnail" src="" alt="Preview" class="preview-thumbnail" />
        <div class="preview-info">
          <span id="image-filename" class="preview-name"></span>
          <span id="image-size" class="preview-size"></span>
        </div>
        <button type="button" class="remove-btn" data-input="image">✕</button>
      </div>
    </div>
  </div>

  <!-- Barra de Progresso -->
  <div id="upload-progress" style="display: none">
    <div class="progress-bar">
      <div id="progress-fill" class="progress-fill"></div>
    </div>
    <span id="progress-text">0%</span>
  </div>

  <!-- Mensagens de Erro -->
  <div id="upload-error" role="alert" class="error-message"></div>

  <!-- Botões -->
  <div class="form-actions">
    <button type="submit" id="submit-btn" class="btn-primary">
      PUBLICAR MÚSICA
    </button>
    <button type="reset" class="btn-secondary">
      LIMPAR
    </button>
  </div>
</form>
```

### 🎯 JavaScript para Drag-and-Drop

```javascript
// Configuração de Drag-and-Drop
const audioDropArea = document.getElementById('audio-drop-area');
const imageDropArea = document.getElementById('image-drop-area');
const audioInput = document.getElementById('audio-input');
const imageInput = document.getElementById('image-input');

// Constantes
const MAX_AUDIO_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;  // 5MB
const ALLOWED_AUDIO_TYPES = ['audio/mpeg'];
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg'];

// Função para configurar drag-and-drop
function setupDragAndDrop(dropArea, fileInput, maxSize, allowedTypes, previewId) {
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropArea.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  // Highlight ao arrastar
  ['dragenter', 'dragover'].forEach(eventName => {
    dropArea.addEventListener(eventName, () => {
      dropArea.classList.add('highlight');
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropArea.addEventListener(eventName, () => {
      dropArea.classList.remove('highlight');
    });
  });

  // Processar drop
  dropArea.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    handleFiles(files, fileInput, maxSize, allowedTypes, previewId);
  });

  // Clique para abrir seletor
  dropArea.addEventListener('click', () => fileInput.click());

  // Mudança no input file
  fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files, fileInput, maxSize, allowedTypes, previewId);
  });
}

// Processar arquivos
function handleFiles(files, fileInput, maxSize, allowedTypes, previewId) {
  const file = files[0];

  if (!file) return;

  // Validar tipo
  if (!allowedTypes.includes(file.type)) {
    showError(`Tipo de arquivo não permitido. Aceitos: ${allowedTypes.join(', ')}`);
    return;
  }

  // Validar tamanho
  if (file.size > maxSize) {
    const maxMB = maxSize / (1024 * 1024);
    showError(`Arquivo muito grande. Máximo: ${maxMB}MB`);
    return;
  }

  // Atualizar input file
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(file);
  fileInput.files = dataTransfer.files;

  // Mostrar preview
  showPreview(file, previewId);
}

// Mostrar preview
function showPreview(file, previewId) {
  const preview = document.getElementById(previewId);
  const filename = preview.querySelector('[id$="-filename"]');
  const filesize = preview.querySelector('[id$="-size"]');

  filename.textContent = file.name;
  filesize.textContent = formatFileSize(file.size);

  if (previewId === 'image-preview') {
    const reader = new FileReader();
    reader.onload = (e) => {
      const thumbnail = preview.querySelector('.preview-thumbnail');
      thumbnail.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  preview.style.display = 'block';
}

// Remover arquivo
document.querySelectorAll('.remove-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const inputId = btn.dataset.input + '-input';
    const previewId = btn.dataset.input + '-preview';
    
    document.getElementById(inputId).value = '';
    document.getElementById(previewId).style.display = 'none';
  });
});

// Formatar tamanho de arquivo
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Mostrar erro
function showError(message) {
  const errorDiv = document.getElementById('upload-error');
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  setTimeout(() => {
    errorDiv.style.display = 'none';
  }, 5000);
}

// Inicializar
setupDragAndDrop(audioDropArea, audioInput, MAX_AUDIO_SIZE, ALLOWED_AUDIO_TYPES, 'audio-preview');
setupDragAndDrop(imageDropArea, imageInput, MAX_IMAGE_SIZE, ALLOWED_IMAGE_TYPES, 'image-preview');
```

### 📋 Checklist de Upload (Conforme UIKits + Uploadcare)

- ✅ Suporte a **Drag-and-Drop**
- ✅ **Preview** de arquivo antes de enviar
- ✅ **Validação de tipo** de arquivo
- ✅ **Validação de tamanho** de arquivo
- ✅ **Botão de remover** arquivo
- ✅ **Barra de progresso** durante upload
- ✅ **Mensagens de erro** claras
- ✅ **Feedback visual** (highlight ao arrastar)
- ✅ **Acessibilidade** (labels, aria-labels)
- ✅ **Responsivo** em mobile

---

## 5. SEGURANÇA DO UPLOAD (Backend)

```typescript
import { storagePut } from './storage';
import { z } from 'zod';

// Validação de entrada
const musicUploadSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  tags: z.string().optional(),
});

// Validação de arquivo
function validateAudioFile(file: File): boolean {
  const MAX_SIZE = 50 * 1024 * 1024; // 50MB
  const ALLOWED_TYPES = ['audio/mpeg'];

  if (file.size > MAX_SIZE) throw new Error('Arquivo muito grande');
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error('Tipo não permitido');

  return true;
}

function validateImageFile(file: File): boolean {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['image/png', 'image/jpeg'];

  if (file.size > MAX_SIZE) throw new Error('Imagem muito grande');
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error('Tipo não permitido');

  return true;
}

// Procedimento de upload
export async function uploadMusic(
  adminId: number,
  data: z.infer<typeof musicUploadSchema>,
  audioFile: File,
  imageFile?: File
) {
  // 1. Validar dados
  const validated = musicUploadSchema.parse(data);

  // 2. Validar arquivos
  validateAudioFile(audioFile);
  if (imageFile) validateImageFile(imageFile);

  // 3. Upload para S3
  const audioBuffer = await audioFile.arrayBuffer();
  const audioResult = await storagePut(
    `musics/${Date.now()}-${audioFile.name}`,
    audioBuffer,
    'audio/mpeg'
  );

  let imageResult = null;
  if (imageFile) {
    const imageBuffer = await imageFile.arrayBuffer();
    imageResult = await storagePut(
      `covers/${Date.now()}-${imageFile.name}`,
      imageBuffer,
      imageFile.type
    );
  }

  // 4. Salvar no banco de dados
  const music = await db.createMusic({
    title: validated.title,
    description: validated.description,
    tags: validated.tags,
    audioUrl: audioResult.url,
    audioKey: audioResult.key,
    coverImageUrl: imageResult?.url,
    coverImageKey: imageResult?.key,
    createdBy: adminId,
  });

  return music;
}
```

---

## 6. RESUMO DAS MELHORES PRÁTICAS IMPLEMENTADAS

| Aspecto | Prática | Benefício |
|--------|---------|-----------|
| **Login** | Usar `<form>` semântico | Acessibilidade + Segurança |
| **Senha** | Hashing com bcrypt (salt 12) | Proteção contra ataques |
| **Validação** | Frontend + Backend | Segurança em camadas |
| **Upload** | Drag-and-drop + Preview | Melhor UX |
| **Segurança** | Validação de tipo/tamanho | Previne ataques |
| **Armazenamento** | S3 + URLs públicas | Escalabilidade |
| **Erro** | Mensagens genéricas | Não revela informações |

---

## 7. PRÓXIMAS ETAPAS

1. ✅ Implementar login simples (e-mail + senha)
2. ✅ Remover autenticação OAuth Manus
3. ✅ Criar formulário de upload com drag-and-drop
4. ✅ Adicionar validação completa (frontend + backend)
5. ✅ Testar em diferentes navegadores
6. ✅ Implementar rate limiting
7. ✅ Adicionar logging de segurança
