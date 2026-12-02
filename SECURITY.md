# Segurança do site Blue World 9

Resumo do que protege o site, como configurar o deploy e como testar.

## Deploy (VPS)

Variável de ambiente no `.env` do servidor, ao lado do `docker-compose.yml`:

```env
# URL do webhook do n8n que recebe os contatos (precisa ser https)
N8N_WEBHOOK_URL=https://SEU-N8N/webhook/...
```

`NEXT_PUBLIC_N8N_WEBHOOK_URL` continua aceita, mas o nome recomendado é `N8N_WEBHOOK_URL`.
A URL é lida **em tempo de execução** pelo servidor: não precisa refazer o build para trocá-la,
basta `docker compose up -d`.

Atualizar o site:

```bash
git pull
docker compose up -d --build
```

## O que está protegido

### Formulário de contato

- O navegador envia para `/api/contact` (mesmo site). O servidor valida e repassa ao n8n.
  **A URL do webhook nunca aparece no código enviado ao navegador.**
- Validação no servidor: campos obrigatórios, formato de e-mail e telefone, tamanho máximo
  de cada campo e corpo de no máximo 16 KB.
- Bloqueia envios de outros sites (Origin diferente), Content-Type diferente de JSON e métodos
  diferentes de POST.
- Limite de 5 envios a cada 10 minutos por IP.
- Campo isca invisível: robôs de spam que o preenchem recebem "ok", mas nada é enviado.
- Caracteres de controle são removidos antes de repassar os dados.
- Se o n8n estiver fora do ar, o visitante ainda é levado ao WhatsApp e o erro é registrado
  no log sem dados pessoais.

### Cabeçalhos HTTP (todas as respostas, em `next.config.ts`)

| Cabeçalho | Efeito |
|---|---|
| `Content-Security-Policy` | Só carrega scripts, estilos e fontes do próprio site; iframes só do YouTube; impede o site de ser embutido em outros (`frame-ancestors 'none'`) |
| `Strict-Transport-Security` | Força HTTPS por 2 anos (sem incluir subdomínios) |
| `X-Frame-Options: DENY` | Bloqueia clickjacking em navegadores antigos |
| `X-Content-Type-Options: nosniff` | Impede o navegador de "adivinhar" o tipo de arquivo |
| `Referrer-Policy` | Não envia a URL completa para outros sites |
| `Permissions-Policy` | Desliga câmera, microfone, localização, pagamento, USB etc. |
| `Cross-Origin-Opener-Policy` | Isola a janela do site |
| (removido) `X-Powered-By` | Não anuncia a tecnologia usada |

### Container Docker

- Imagem `standalone`: só o servidor compilado, sem código-fonte, sem dependências de
  desenvolvimento, sem npm/yarn.
- Roda como usuário sem privilégios (`nextjs`, uid 1001).
- `read_only: true`: o sistema de arquivos do container é somente leitura
  (só `/tmp` e o cache de imagens do Next são graváveis, em memória).
- `cap_drop: ALL` e `no-new-privileges`: o processo não tem nenhuma capacidade especial do Linux.
- Limites de memória (512 MB) e de processos (200).
- `HEALTHCHECK`: o Docker detecta se o site parou de responder.
- `.env`, chaves e certificados nunca entram na imagem (`.dockerignore`).

### Dependências

- Next.js na versão estável (não canary).
- `npm audit`: 0 vulnerabilidades. Rode de novo periodicamente:

```bash
npm audit          # lista problemas
npm audit fix      # corrige o que for compatível
```

## Testes

```bash
npm test                                         # unitários (idiomas e validação do formulário)
npm run build
BASE_URL=http://localhost:3000 npm run test:e2e  # ponta a ponta contra o site rodando
```

Os testes de ponta a ponta cobrem redirecionamento de idioma, as páginas nos dois idiomas,
os cabeçalhos de segurança, a API de contato (validação, limites, spam, origem) e verificam que
nenhuma URL de webhook vai para o navegador.

> Não rode `test:e2e` contra produção com `N8N_WEBHOOK_URL` configurada: o teste de "lead válido"
> enviaria um contato de teste ao n8n.

## Recomendações de infraestrutura (fora do código)

- **Porta 3000:** se o site fica atrás de um proxy reverso (Nginx/Traefik/painel da Hostinger)
  no mesmo VPS, troque `"3000:3000"` por `"127.0.0.1:3000:3000"` no `docker-compose.yml`, para
  que o Node não fique acessível direto pela internet, sem HTTPS.
- **Cloudflare (grátis)** na frente do domínio: proteção contra DDoS, firewall e detecção de país
  para o idioma (o código já lê o cabeçalho `CF-IPCountry`). Ao ativar, defina também
  `TRUSTED_IP_HEADER=cf-connecting-ip` no `.env`, para o limite de envios usar o IP real do
  visitante. **Não defina essa variável sem Cloudflare**: qualquer pessoa poderia forjar o cabeçalho.
- Firewall do VPS liberando só 22 (SSH), 80 e 443.
