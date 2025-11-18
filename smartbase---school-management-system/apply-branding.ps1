# PowerShell Script to Apply Branding to All Components
# This script replaces hardcoded colors with branded alternatives

Write-Host "🎨 Starting Branding Application Process..." -ForegroundColor Cyan

# Get all TypeScript and TSX files in components directory
$files = Get-ChildItem -Path ".\components" -Include @("*.tsx", "*.ts") -Recurse -File | 
    Where-Object { $_.Name -notlike "*test*" -and $_.Name -notlike "*spec*" }

$totalFiles = $files.Count
$processedFiles = 0
$modifiedFiles = 0

foreach ($file in $files) {
    $processedFiles++
    Write-Progress -Activity "Applying Branding" -Status "Processing $($file.Name)" -PercentComplete (($processedFiles / $totalFiles) * 100)
    
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    $modified = $false
    
    # Add useDynamicBranding import if file uses hardcoded colors and doesn't have it
    if ($content -match "(bg-white|bg-gray-|text-gray-|border-gray-|bg-blue-|text-blue-)" -and 
        $content -notmatch "useDynamicBranding") {
        
        # Find the last import statement
        if ($content -match "(?ms)(import .+ from .+;)\s*\n\s*\n") {
            $lastImport = $Matches[0]
            $replacement = $lastImport + "import { useDynamicBranding } from '../hooks/useDynamicBranding';`n`n"
            $content = $content -replace [regex]::Escape($lastImport), $replacement
            $modified = $true
        }
    }
    
    # Replace common background patterns
    $replacements = @{
        # White/Gray backgrounds -> Surface
        'className="([^"]*?)bg-white dark:bg-gray-800([^"]*?)"' = 'className="$1bg-branded-surface$2"'
        'className="([^"]*?)bg-gray-50 dark:bg-gray-700([^"]*?)"' = 'className="$1$2" style={{ backgroundColor: colors.primaryColor + ''10'' }}'
        
        # Blue backgrounds -> Primary
        'className="([^"]*?)bg-blue-600([^"]*?)"' = 'className="$1bg-branded-primary$2"'
        'className="([^"]*?)bg-blue-500([^"]*?)"' = 'className="$1bg-branded-primary$2"'
        
        # Blue text -> Primary text
        'className="([^"]*?)text-blue-600([^"]*?)"' = 'className="$1text-branded-primary$2"'
        'className="([^"]*?)text-blue-500([^"]*?)"' = 'className="$1text-branded-primary$2"'
        
        # Blue borders -> Primary border
        'className="([^"]*?)border-blue-600([^"]*?)"' = 'className="$1border-branded-primary$2"'
        
        # Button classes
        'className="([^"]*?)bg-blue-600 text-white([^"]*?)"' = 'className="$1btn-branded-primary$2"'
        'className="([^"]*?)bg-blue-600 text-white hover:bg-blue-700([^"]*?)"' = 'className="$1btn-branded-primary$2"'
        
        # Card backgrounds
        'className="([^"]*?)bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600([^"]*?)"' = 'className="$1card-branded$2"'
        
        # Input fields
        'className="([^"]*?)border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white([^"]*?)"' = 'className="$1input-branded$2"'
    }
    
    foreach ($pattern in $replacements.Keys) {
        $replacement = $replacements[$pattern]
        if ($content -match $pattern) {
            $content = $content -replace $pattern, $replacement
            $modified = $true
        }
    }
    
    # Only write if content changed
    if ($modified -and $content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $modifiedFiles++
        Write-Host "  ✓ Modified: $($file.Name)" -ForegroundColor Green
    }
}

Write-Host "`n✨ Branding Application Complete!" -ForegroundColor Cyan
Write-Host "   Total files processed: $processedFiles" -ForegroundColor White
Write-Host "   Files modified: $modifiedFiles" -ForegroundColor Green
Write-Host "`n📝 Next steps:" -ForegroundColor Yellow
Write-Host "   1. Review changes with: git diff" -ForegroundColor White
Write-Host "   2. Add branding hooks to components that need them" -ForegroundColor White
Write-Host "   3. Test thoroughly with different school brandings" -ForegroundColor White
Write-Host "   4. Manually update complex components that need custom branding logic" -ForegroundColor White
