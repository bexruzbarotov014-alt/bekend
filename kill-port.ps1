# 5000 portni ishlatayotgan jarayonni to'xtatish scripti

Write-Host "5000 portni ishlatayotgan jarayonlarni qidiryapman..." -ForegroundColor Yellow

# 5000 portni ishlatayotgan jarayonlarni topish
$processes = netstat -ano | findstr :5000

if ($processes) {
    Write-Host "5000 portni ishlatayotgan jarayonlar topildi:" -ForegroundColor Red
    $processes | ForEach-Object {
        Write-Host $_ -ForegroundColor Red
        # Process ID ni ajratish
        $parts = $_ -split '\s+'
        if ($parts.Length -gt 0) {
            $pid = $parts[$parts.Length - 1]
            if ($pid -match '^\d+$') {
                Write-Host "Jarayonni to'xtatyapman: PID $pid" -ForegroundColor Yellow
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            }
        }
    }
    Write-Host "Jarayonlar to'xtatildi!" -ForegroundColor Green
} else {
    Write-Host "5000 port bo'sh." -ForegroundColor Green
}

# Node.js jarayonlarini to'xtatish
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "Node.js jarayonlarini to'xtatyapman..." -ForegroundColor Yellow
    $nodeProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Write-Host "Node.js jarayonlari to'xtatildi!" -ForegroundColor Green
} else {
    Write-Host "Node.js jarayonlari topilmadi." -ForegroundColor Green
}

Write-Host "`nTugadi! Endi server ni ishga tushirishingiz mumkin." -ForegroundColor Cyan

