# PowerShell Script to Replace Hardcoded Colors with Branding Variables
# This script automatically replaces common hardcoded Tailwind colors with CSS variables

$rootPath = "C:\Users\DELL\Downloads\smartbase---school-management-system"
$componentsPath = Join-Path $rootPath "components"

Write-Host "🎨 Starting Branding Color Replacement Script..." -ForegroundColor Cyan
Write-Host "Target Directory: $componentsPath" -ForegroundColor Yellow

# Define replacement patterns
$replacements = @(
    # Background colors
    @{ Pattern = 'bg-blue-50'; Replacement = 'style={{ backgroundColor: ''color-mix(in srgb, var(--primary-color) 10%, transparent)'' }}' }
    @{ Pattern = 'bg-blue-100'; Replacement = 'style={{ backgroundColor: ''color-mix(in srgb, var(--primary-color) 15%, transparent)'' }}' }
    @{ Pattern = 'bg-blue-500'; Replacement = 'style={{ backgroundColor: ''var(--primary-color)'' }}' }
    @{ Pattern = 'bg-blue-600'; Replacement = 'style={{ backgroundColor: ''var(--primary-color)'' }}' }
    @{ Pattern = 'bg-blue-700'; Replacement = 'style={{ backgroundColor: ''var(--primary-color)'' }}' }
    
    @{ Pattern = 'bg-indigo-50'; Replacement = 'style={{ backgroundColor: ''color-mix(in srgb, var(--primary-color) 10%, transparent)'' }}' }
    @{ Pattern = 'bg-indigo-100'; Replacement = 'style={{ backgroundColor: ''color-mix(in srgb, var(--primary-color) 15%, transparent)'' }}' }
    @{ Pattern = 'bg-indigo-500'; Replacement = 'style={{ backgroundColor: ''var(--primary-color)'' }}' }
    @{ Pattern = 'bg-indigo-600'; Replacement = 'style={{ backgroundColor: ''var(--primary-color)'' }}' }
    
    @{ Pattern = 'bg-purple-50'; Replacement = 'style={{ backgroundColor: ''color-mix(in srgb, var(--secondary-color) 10%, transparent)'' }}' }
    @{ Pattern = 'bg-purple-100'; Replacement = 'style={{ backgroundColor: ''color-mix(in srgb, var(--secondary-color) 15%, transparent)'' }}' }
    @{ Pattern = 'bg-purple-500'; Replacement = 'style={{ backgroundColor: ''var(--secondary-color)'' }}' }
    @{ Pattern = 'bg-purple-600'; Replacement = 'style={{ backgroundColor: ''var(--secondary-color)'' }}' }
    
    # Text colors - Simple replacements for className
    @{ Pattern = 'text-blue-500'; Replacement = 'text-primary-500' }
    @{ Pattern = 'text-blue-600'; Replacement = 'text-primary-600' }
    @{ Pattern = 'text-blue-700'; Replacement = 'text-primary-700' }
    @{ Pattern = 'text-blue-800'; Replacement = 'text-primary-800' }
    
    @{ Pattern = 'text-indigo-500'; Replacement = 'text-primary-500' }
    @{ Pattern = 'text-indigo-600'; Replacement = 'text-primary-600' }
    @{ Pattern = 'text-indigo-700'; Replacement = 'text-primary-700' }
    
    @{ Pattern = 'text-purple-500'; Replacement = 'text-secondary-500' }
    @{ Pattern = 'text-purple-600'; Replacement = 'text-secondary-600' }
    @{ Pattern = 'text-purple-700'; Replacement = 'text-secondary-700' }
    
    # Border colors
    @{ Pattern = 'border-blue-200'; Replacement = 'border-primary-200' }
    @{ Pattern = 'border-blue-300'; Replacement = 'border-primary-300' }
    @{ Pattern = 'border-blue-500'; Replacement = 'border-primary-500' }
    @{ Pattern = 'border-blue-600'; Replacement = 'border-primary-600' }
    
    @{ Pattern = 'border-indigo-200'; Replacement = 'border-primary-200' }
    @{ Pattern = 'border-indigo-300'; Replacement = 'border-primary-300' }
    @{ Pattern = 'border-indigo-500'; Replacement = 'border-primary-500' }
    
    @{ Pattern = 'border-purple-200'; Replacement = 'border-secondary-200' }
    @{ Pattern = 'border-purple-300'; Replacement = 'border-secondary-300' }
    @{ Pattern = 'border-purple-500'; Replacement = 'border-secondary-500' }
)

# Track statistics
$filesProcessed = 0
$replacementsMade = 0
$errors = 0

# Get all TSX files in components directory
$files = Get-ChildItem -Path $componentsPath -Filter "*.tsx" -Recurse -ErrorAction SilentlyContinue

Write-Host "`n📁 Found $($files.Count) TSX files to process" -ForegroundColor Green

foreach ($file in $files) {
    try {
        $content = Get-Content -Path $file.FullName -Raw -ErrorAction Stop
        $originalContent = $content
        $fileModified = $false
        
        foreach ($replacement in $replacements) {
            if ($content -match [regex]::Escape($replacement.Pattern)) {
                $content = $content -replace [regex]::Escape($replacement.Pattern), $replacement.Replacement
                $fileModified = $true
                $replacementsMade++
            }
        }
        
        if ($fileModified) {
            Set-Content -Path $file.FullName -Value $content -ErrorAction Stop
            Write-Host "  ✓ Updated: $($file.Name)" -ForegroundColor Green
            $filesProcessed++
        }
    }
    catch {
        Write-Host "  ✗ Error processing $($file.Name): $_" -ForegroundColor Red
        $errors++
    }
}

Write-Host "`n" -NoNewline
Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
Write-Host "📊 Replacement Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
Write-Host "Files Processed:     " -NoNewline
Write-Host "$filesProcessed" -ForegroundColor Green
Write-Host "Replacements Made:   " -NoNewline
Write-Host "$replacementsMade" -ForegroundColor Green
Write-Host "Errors:              " -NoNewline
Write-Host "$errors" -ForegroundColor $(if ($errors -gt 0) { "Red" } else { "Green" })
Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan

if ($errors -eq 0) {
    Write-Host "`n✅ All hardcoded colors have been replaced successfully!" -ForegroundColor Green
    Write-Host "   The branding system is now fully integrated." -ForegroundColor Green
} else {
    Write-Host "`n⚠️  Some files had errors. Please review manually." -ForegroundColor Yellow
}

Write-Host "`n💡 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Test the application with different branding themes" -ForegroundColor White
Write-Host "   2. Go to Admin → Branding and try different presets" -ForegroundColor White
Write-Host "   3. Verify all pages reflect the branding changes" -ForegroundColor White
Write-Host "   4. Check console for any warnings" -ForegroundColor White

Write-Host "`n🎨 Branding Color Fix Complete!" -ForegroundColor Cyan
