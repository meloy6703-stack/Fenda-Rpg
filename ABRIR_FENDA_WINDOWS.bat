@echo off
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
    node abrir_fenda.cjs
    if errorlevel 1 pause
    exit /b
)
where py >nul 2>nul
if not errorlevel 1 (
    py -3 abrir_fenda.py
    if errorlevel 1 pause
    exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
    python abrir_fenda.py
    if errorlevel 1 pause
    exit /b
)
echo Instale Node.js ou Python 3 e abra este arquivo novamente.
echo Para usar so fichas sem o OBS, abra index.html.
pause
