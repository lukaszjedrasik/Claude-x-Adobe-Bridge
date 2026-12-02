@echo off
setlocal
set "DEST=%APPDATA%\Adobe\CEP\extensions\com.claude.bridge"
echo Wlaczam niepodpisane rozszerzenia Adobe (PlayerDebugMode)...
for %%V in (9 10 11 12 13 14) do reg add "HKCU\Software\Adobe\CSXS.%%V" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul
echo Kopiuje panel do: %DEST%
if exist "%DEST%" rmdir /s /q "%DEST%"
xcopy /e /i /y "%~dp0panel" "%DEST%" >nul
echo.
echo Gotowe. Zrestartuj Premiere / After Effects i otworz: Window ^> Extensions ^> Claude Bridge
pause
