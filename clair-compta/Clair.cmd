@echo off
setlocal
set "page=%~dp0index.html"
if not exist "%page%" goto missing
for %%B in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do (
 if exist "%%~B" (
  start "" "%%~B" "--app=file:///%page:\=/%"
  exit /b
 )
)
echo Chrome ou Edge est requis. Ouvrez index.html avec votre navigateur.
pause
exit /b
:missing
echo Placez Clair.cmd dans le meme dossier que index.html.
pause
