@echo off
REM NotebookLM -> Obsidian sync wrapper for Windows Task Scheduler.
REM Uses the project's virtual environment, so no global/Administrator install is needed.
setlocal

REM ---- Configure these two lines -------------------------------------------
set "VAULT_PATH=%USERPROFILE%\Documents\Obsidian\MyVault"
set "EXTRA_ARGS="
REM Example: set "EXTRA_ARGS=--ai-enhance"
REM -------------------------------------------------------------------------

set "BASE_DIR=%~dp0"
set "PYTHON=%BASE_DIR%venv\Scripts\python.exe"
set "LOG_FILE=%BASE_DIR%sync.log"
set "PYTHONIOENCODING=utf-8"

if not exist "%PYTHON%" (
    echo [%DATE% %TIME%] ERRO: venv em falta. Execute: python -m venv venv >> "%LOG_FILE%"
    exit /b 2
)

REM Keep the log from growing forever: rotate above ~1 MB.
for %%F in ("%LOG_FILE%") do if %%~zF GTR 1048576 move /y "%LOG_FILE%" "%LOG_FILE%.old" >nul

echo [%DATE% %TIME%] Iniciar sincronizacao >> "%LOG_FILE%"
"%PYTHON%" "%BASE_DIR%notebooklm_obsidian_sync.py" --vault "%VAULT_PATH%" --action sync %EXTRA_ARGS% >> "%LOG_FILE%" 2>&1
set "RC=%ERRORLEVEL%"

if "%RC%"=="0" (
    echo [%DATE% %TIME%] Sucesso >> "%LOG_FILE%"
) else if "%RC%"=="3" (
    echo [%DATE% %TIME%] Concluido com conflitos para rever >> "%LOG_FILE%"
) else (
    echo [%DATE% %TIME%] FALHA ^(codigo %RC%^) >> "%LOG_FILE%"
)

endlocal & exit /b %RC%
