@echo off
cd /d "%~dp0"
if not exist "index.html" (
  echo Nao encontrei o index.html nesta pasta. Deixe este arquivo junto com os outros.
  pause
  exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut($d+'\Meu organizador.lnk'); $s.TargetPath='%~dp0index.html'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%~dp0icone.ico,0'; $s.Save()"
echo.
echo Pronto! O atalho "Meu organizador" foi criado na area de trabalho.
pause
