# UFCD 10791 — Segurança em Aplicações Web JAVA

Material de apoio interativo da UFCD 10791 (*Desenvolvimento de Aplicações Web em JAVA*): cada tópico mostra uma **má prática** e a **boa prática** correspondente, com exemplos de código Java.

Aplicação Angular 21 estática (sem backend), com Tailwind CSS 4 compilado no build — sem CDNs nem scripts de terceiros em runtime.

## Executar localmente

**Pré-requisitos:** Node.js 20.19+ (ou 22 LTS)

```bash
npm ci          # instala exatamente as versões do package-lock.json
npm run dev     # http://localhost:3000
npm run build   # gera dist/browser/
```

## Estrutura

```
src/
  main.ts                       # bootstrap (zoneless)
  app.component.{ts,html,css}   # layout, navegação, scroll-spy, deep links (#id)
  data/security-topics.ts       # TODO o conteúdo dos tópicos — editar aqui
  models/security-topic.ts      # tipos do conteúdo
  shared/                       # ícones, cartão de prática, texto rico seguro
  styles.css                    # Tailwind + estilos globais
tools/notebooklm-obsidian/      # ferramenta independente: NotebookLM → Obsidian (ver README próprio)
```

### Adicionar um tópico

Acrescenta um objeto a `SECURITY_TOPICS` em `src/data/security-topics.ts`. O `id` tem de ser único e em minúsculas com hífens (ex.: `path-traversal`), porque é usado no URL (`/#path-traversal`); em modo de desenvolvimento a aplicação falha logo se não for. As descrições aceitam `**negrito**` e `` `código` `` (renderizados como texto, nunca como HTML).

## Deploy

O build produz ficheiros estáticos em `dist/browser/`. A página já inclui uma Content-Security-Policy em `<meta>`, mas alguns cabeçalhos só funcionam como **cabeçalhos HTTP** do servidor. Configura no alojamento:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## Segurança das dependências

- Versões fixadas com `~` e `package-lock.json` versionado → instalações reprodutíveis.
- `overrides` no `package.json` força versões corrigidas de dependências transitivas das ferramentas de build.
- `npm audit` deve reportar 0 vulnerabilidades; o Dependabot (`.github/dependabot.yml`) abre PRs de atualização semanalmente.
