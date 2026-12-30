@echo off
@rem Copyright 2026 Peymaan Abedinpour. All rights reserved. See LICENSES.txt.
@rem developed by peymaan abedinpour peymaanabedinpour.ir
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  start "" "%~dp0index.html"
  exit /b
)
node.exe serve.cjs --open

