# Integração NotebookLM → Obsidian — Guia Windows

Sincroniza as notas dos teus notebooks do NotebookLM para um vault Obsidian (um ficheiro Markdown por notebook), com enriquecimento opcional pelo Claude: estrutura mais limpa, tags, perguntas de estudo e ligações entre notas relacionadas.

| Ficheiro | Para que serve |
|---|---|
| `notebooklm_obsidian_sync.py` | O script de sincronização (substitui o antigo `notebooklm_obsidian_advanced.py`) |
| `requirements.txt` | Dependências Python |
| `sync.bat` | Wrapper para o Agendador de Tarefas |
| `test_notebooklm_obsidian_sync.py` | Testes offline (`python -m unittest -v`) |

---

## ✅ Pré-requisitos

- **Windows 10/11**
- **Python 3.11 ou superior** — o `notebooklm-mcp-cli` não instala em 3.10
- **Google Chrome** — o `nlm login` usa-o para iniciar sessão
- **Obsidian** e uma conta Google com acesso ao NotebookLM
- *(Opcional, para `--ai-enhance`)* acesso à Claude API

> **Não precisas de PowerShell como Administrador** em nenhum passo. Instalar pacotes como Administrador instala-os para todo o sistema e é um risco desnecessário.

---

## 🚀 Passo 1: Instalar Python

```powershell
python --version
```

Se aparecer `Python 3.11.x` ou superior, avança. Caso contrário, instala a versão mais recente de <https://www.python.org/downloads/> e **marca “Add python.exe to PATH”** no instalador. Depois reabre o PowerShell.

---

## 📁 Passo 2: Pasta de trabalho e ambiente virtual

Copia esta pasta (`tools/notebooklm-obsidian`) para, por exemplo, `%USERPROFILE%\notebooklm-sync`, e cria lá um ambiente virtual:

```powershell
cd $env:USERPROFILE\notebooklm-sync
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
nlm --version
```

Resultado esperado: `nlm version 0.20.1` (ou superior).

> Se o PowerShell bloquear o `Activate.ps1`, executa uma vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, ou chama diretamente `.\venv\Scripts\python.exe` sem ativar.

---

## 🔐 Passo 3: Autenticação no NotebookLM

```powershell
nlm login
```

Abre o Chrome para iniciares sessão na tua conta Google. Quando perguntar onde guardar a sessão, escolhe **`protected`** (cofre de credenciais do Windows) em vez de `file`. A configuração fica em `%USERPROFILE%\.notebooklm-mcp-cli\`.

Verificar:

```powershell
nlm login --check
nlm notebook list
```

Se algo falhar, `nlm doctor` diagnostica a instalação.

> `nlm setup add ...` **não** é um passo de login: serve apenas para ligar o servidor MCP do NotebookLM a ferramentas como `claude-desktop`, `claude-code` ou `cursor`. Não é necessário para este script.

---

## 📍 Passo 4: Encontrar o caminho do vault

O Obsidian guarda a lista de vaults em `%APPDATA%\obsidian\obsidian.json`:

```powershell
(Get-Content "$env:APPDATA\obsidian\obsidian.json" | ConvertFrom-Json).vaults.PSObject.Properties.Value.path
```

Em alternativa, no Obsidian: *Abrir outro vault* → *Gerir vaults* → menu do vault → *Mostrar no Explorador*. Exemplos:

```
C:\Users\<utilizador>\Documents\Obsidian\MyVault
C:\Users\<utilizador>\OneDrive\Obsidian\Research
```

---

## ⚙️ Passo 5: Primeira sincronização (manual)

```powershell
cd $env:USERPROFILE\notebooklm-sync
.\venv\Scripts\Activate.ps1

# Ver notebooks disponíveis
python notebooklm_obsidian_sync.py --vault "C:\Users\<utilizador>\Documents\Obsidian\MyVault" --action list

# Simular, sem escrever nada
python notebooklm_obsidian_sync.py --vault "C:\...\MyVault" --action sync --dry-run

# Sincronizar
python notebooklm_obsidian_sync.py --vault "C:\...\MyVault" --action sync
```

Os ficheiros aparecem em `MyVault\NotebookLM Sync\`, um por notebook:

```markdown
---
title: "Research Notes"
notebook_id: "abc123xyz"
tags: ["notebooklm", "synced", "segurança-web"]
created: "2026-05-12T09:00:00Z"
updated: "2026-05-12T09:00:00Z"
source: notebooklm
---

# Research Notes

## Nome da nota
Conteúdo…

## Perguntas de estudo        ← só com --ai-enhance
## Notas relacionadas         ← [[links]] para notebooks com tags em comum
```

### Opções

| Opção | Efeito |
|---|---|
| `--notebook "ID ou título"` | Sincroniza só esse notebook (pode repetir) |
| `--ai-enhance` | Claude melhora a estrutura e gera tags + perguntas de estudo |
| `--conflict-resolution manual` | *(omissão)* Em conflito, mantém a versão local e guarda a remota em `… .conflito-remoto.md` |
| `--conflict-resolution remote` | Em conflito, usa a versão remota e guarda a local em `… .AAAAMMDD-HHMMSS.bak` |
| `--conflict-resolution merge` | Em conflito, o Claude funde as duas versões (exige `--ai-enhance`; guarda `.bak`) |
| `--dry-run` | Mostra o que faria, sem escrever |
| `--profile NOME` | Usa outro perfil do `nlm` |
| `--model ID` | Outro modelo Claude (omissão: `claude-opus-5-5`) |

**Como os conflitos são detetados:** o script guarda em `.sync-manifest.json` o hash do que escreveu e do conteúdo remoto. Só há conflito quando **ambos** mudaram desde a última sincronização. Se só editaste localmente, a tua edição é mantida; se só o NotebookLM mudou, o ficheiro é atualizado. Para aceitar uma versão remota pendente, apaga o ficheiro local (ou corre uma vez com `--conflict-resolution remote`).

**Custos do Claude:** notebooks sem alterações não voltam a ser enviados ao Claude; o resultado anterior é reutilizado.

### Claude API (opcional)

Só é necessária para `--ai-enhance`. Autentica de uma destas formas:

1. `ant auth login` (início de sessão no browser com a tua conta da Claude Console; não precisas de criar uma chave), ou
2. variável de ambiente `ANTHROPIC_API_KEY`: `setx ANTHROPIC_API_KEY "<a tua chave>"` (fica guardada em texto simples no perfil do Windows; prefere a opção 1).

O conteúdo das notas é enviado ao Claude **apenas** com `--ai-enhance`.

---

## 🔄 Passo 6: Automação com o Agendador de Tarefas

### 6.1 Configurar `sync.bat`

Edita as duas linhas no topo de `sync.bat`:

```batch
set "VAULT_PATH=%USERPROFILE%\Documents\Obsidian\MyVault"
set "EXTRA_ARGS="
```

O `.bat` usa o Python do `venv`, roda o log (`sync.log`) acima de ~1 MB e devolve o código de saída do script (`0` sucesso, `1` falhas, `2` configuração, `3` conflitos para rever).

### 6.2 Criar a tarefa

1. Abre o **Agendador de Tarefas** → **Criar Tarefa Básica…**
2. **Nome:** `NotebookLM Sync`
3. **Disparador:** Diariamente, `09:00` (ou o que preferires)
4. **Ação:** *Iniciar um programa*
   - **Programa/script:** `C:\Users\<utilizador>\notebooklm-sync\sync.bat`
   - **Iniciar em:** `C:\Users\<utilizador>\notebooklm-sync` ← não deixes vazio
5. Termina e abre as **Propriedades** da tarefa:
   - **Geral:** *Executar apenas quando o utilizador tiver sessão iniciada* — a sessão do `nlm` está no cofre de credenciais do teu utilizador
   - **Definições:** *Se a tarefa falhar, reiniciar a cada 1 hora, até 3 vezes*; *Parar a tarefa se for executada durante mais de 1 hora*

### 6.3 Testar

Botão direito na tarefa → **Executar**, depois:

```powershell
Get-Content $env:USERPROFILE\notebooklm-sync\sync.log -Tail 20
```

---

## 🔍 Resolução de problemas

| Sintoma | Causa provável e solução |
|---|---|
| `python` não é reconhecido | Python fora do PATH. Reinstala marcando *Add to PATH*, ou usa `py -3` / o caminho completo `...\Python3xx\python.exe` |
| `nlm` não é reconhecido | O venv não está ativo. Ativa-o, ou usa `python -m notebooklm_tools.cli.main ...`, ou passa `--nlm "C:\...\venv\Scripts\nlm.exe"` ao script |
| `ERROR: ... requires a different Python` ao instalar | Python < 3.11. Atualiza o Python |
| `nlm: Not authenticated` / sessão expirada | Corre `nlm login` outra vez (as sessões Google expiram) |
| `O vault não existe` | Caminho errado. Confirma com `Test-Path "C:\...\MyVault"` (Passo 4) |
| `Permission denied` / ficheiro bloqueado | **Não** executes como Administrador. Verifica se o ficheiro está aberto noutra app, se a pasta não é só de leitura, ou se o OneDrive tem o ficheiro só *online* (marca a pasta como *Manter sempre neste dispositivo*) |
| Caracteres estranhos no log | O `.bat` já força UTF-8; abre o log com um editor em UTF-8 |

**Códigos do Agendador** (separador *Histórico* / *Resultado da última execução*):

| Código | Significado |
|---|---|
| `0x0` | Sucesso |
| `0x1` | O script terminou com erro — vê `sync.log` |
| `0x2` / `0x3` | Configuração ou conflitos (códigos de saída 2/3 do script) — vê `sync.log` |
| `0x80070002` | Ficheiro não encontrado — confirma *Programa/script* e *Iniciar em* |
| `0x41301` | A tarefa ainda está em execução (não é um erro de permissões) |
| `0x41303` | A tarefa ainda não foi executada |

---

## 🔐 Segurança

| Aspeto | Configuração |
|---|---|
| Sessão Google (`nlm`) | Modo `protected`: cifrada com o cofre de credenciais do Windows; configuração em `%USERPROFILE%\.notebooklm-mcp-cli\` |
| Credenciais Claude | `ant auth login` (recomendado) ou `ANTHROPIC_API_KEY`; o script nunca as guarda nem as escreve no log |
| Conteúdo enviado ao Claude | Só com `--ai-enhance`. As notas são enviadas como dados delimitados, e o modelo é instruído a não seguir instruções escritas dentro delas |
| Tarefa agendada | Corre com a tua conta de utilizador, não com SYSTEM nem como Administrador |
| Disco | Ativa o BitLocker (Windows Pro) ou a *Encriptação de dispositivo* (Windows Home, em hardware compatível). O OneDrive cifra em trânsito e nos servidores, mas não é encriptação ponto-a-ponto |

---

## 📈 Próximas melhorias

- [ ] Notificação do Windows quando a sincronização falha
- [ ] Sincronização bidirecional (Obsidian → NotebookLM via `nlm note update`)
- [ ] Exportar também relatórios/flashcards do Studio

---

## 📞 Documentação

- Python no Windows: <https://docs.python.org/3/using/windows.html>
- Agendador de Tarefas: <https://learn.microsoft.com/windows/win32/taskschd/task-scheduler-start-page>
- NotebookLM CLI: <https://pypi.org/project/notebooklm-mcp-cli/>
- Obsidian: <https://help.obsidian.md/>

**Compatível com:** Windows 10/11 · Python 3.11+ · notebooklm-mcp-cli 0.20.x
