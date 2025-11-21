Write-Host "Iniciando servidor local..." -ForegroundColor Green
Write-Host ""
Write-Host "Acesse: http://localhost:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pressione Ctrl+C para parar o servidor" -ForegroundColor Yellow
Write-Host ""

Set-Location $PSScriptRoot

# Tenta Python primeiro
try {
    python -m http.server 8000
} catch {
    # Se Python não funcionar, tenta npx serve
    Write-Host "Python não encontrado. Tentando npx serve..." -ForegroundColor Yellow
    npx --yes serve -p 8000
}

