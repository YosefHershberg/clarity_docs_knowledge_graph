@echo off
rem Opens the browser as soon as the app answers (gives up after about two minutes).
for /l %%i in (1,1,120) do (
  curl.exe -s -o nul --noproxy 127.0.0.1 http://127.0.0.1:3141/ && start "" http://localhost:3141 && exit
  ping -n 2 127.0.0.1 >nul
)
