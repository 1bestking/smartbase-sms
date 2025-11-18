# Set Custom Claims for All Users using Firebase REST API

$projectId = "smartbase-68d40"

Write-Host "🔧 Setting custom claims for all users..." -ForegroundColor Cyan
Write-Host ""

# Get Firebase ID token
Write-Host "Getting Firebase access token..." -ForegroundColor Yellow
$token = firebase login:ci --no-localhost 2>&1 | Out-String
if ($LASTEXITCODE -ne 0) {
    $token = (firebase login:list 2>&1 | Select-String -Pattern "Logged in as" | Out-String).Trim()
    if ($token) {
        Write-Host "✅ Already logged in" -ForegroundColor Green
    } else {
        Write-Host "❌ Not logged in to Firebase CLI" -ForegroundColor Red
        Write-Host "Run: firebase login" -ForegroundColor Yellow
        exit 1
    }
}

# Read users from export
$usersData = Get-Content users.json | ConvertFrom-Json
$users = $usersData.users

Write-Host "📊 Found $($users.Count) users" -ForegroundColor Cyan
Write-Host ""

# Get Firestore data for each user
Write-Host "Fetching user data from Firestore..." -ForegroundColor Yellow

$successCount = 0
$errorCount = 0

foreach ($user in $users) {
    Write-Host "Processing: $($user.email)" -ForegroundColor White
    
    try {
        # Get user data from Firestore using Firebase CLI
        $firestoreData = firebase firestore:get users/$($user.localId) --project=$projectId 2>&1 | Out-String
        
        if ($firestoreData -match '"role"\s*:\s*"([^"]+)"' -and $firestoreData -match '"schoolId"\s*:\s*"([^"]+)"') {
            $role = $matches[1]
            $schoolId = $matches[2]
            
            Write-Host "  Role: $role" -ForegroundColor Gray
            Write-Host "  School ID: $schoolId" -ForegroundColor Gray
            
            # Set custom claims using Firebase CLI
            $claimsJson = @{
                role = $role
                schoolId = $schoolId
            } | ConvertTo-Json -Compress
            
            firebase auth:update-user $($user.localId) --custom-claims $claimsJson --project=$projectId 2>&1 | Out-Null
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "  ✅ Claims set successfully" -ForegroundColor Green
                $successCount++
            } else {
                Write-Host "  ❌ Failed to set claims" -ForegroundColor Red
                $errorCount++
            }
        } else {
            Write-Host "  ⚠️  Missing role or schoolId in Firestore" -ForegroundColor Yellow
            $errorCount++
        }
    } catch {
        Write-Host "  ❌ Error: $_" -ForegroundColor Red
        $errorCount++
    }
    
    Write-Host ""
}

Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
Write-Host "              SUMMARY" -ForegroundColor White
Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ Success: $successCount users" -ForegroundColor Green
Write-Host "❌ Errors: $errorCount users" -ForegroundColor Red
Write-Host "═══════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  IMPORTANT: All users must log out and log back in!" -ForegroundColor Yellow
Write-Host "   Or clear browser storage: localStorage.clear(); sessionStorage.clear();" -ForegroundColor Yellow
Write-Host ""
