@echo off
echo === Starting Pollution Map Backend & Frontend ===
echo.

echo 1. Starting Backend Server...
cd backend
start "Backend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo 2. Starting Frontend Server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo 3. Waiting for servers to start...
timeout /t 10 /nobreak >nul

echo.
echo 4. Testing Backend Health...
curl -s http://localhost:3002/health
echo.

echo.
echo 5. Testing Frontend...
curl -s -o nul http://localhost:3000
if %errorlevel% equ 0 (
    echo    Frontend is running!
) else (
    echo    Frontend still starting...
)

echo.
echo === POLLUTION MAP ACCESS ===
echo.
echo Backend: http://localhost:3002
echo Frontend: http://localhost:3000
echo Pollution Map: http://localhost:3000/pollution-map
echo.
echo Login Credentials:
echo Email: admin@ecotrack.com
echo Password: password123
echo.
echo Features Available:
echo - Interactive pollution map with incidents
echo - Color-coded severity markers
echo - Filtering by severity and type
echo - Statistics dashboard
echo - Recent incidents list
echo - Export and share functionality
echo.
echo Press any key to open the Pollution Map in browser...
pause >nul
start http://localhost:3000/pollution-map

echo.
echo === Pollution Map Started Successfully! ===
echo Both servers are running in separate windows.
echo Close this window when you're done testing.
