# Firebase Configuration Deployment Script
# This script deploys Firestore rules and indexes

Write-Host "🔥 Firebase Configuration Deployment" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if Firebase CLI is installed
Write-Host "Checking Firebase CLI..." -ForegroundColor Yellow
$firebaseVersion = firebase --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Firebase CLI not found. Please install it first:" -ForegroundColor Red
    Write-Host "   npm install -g firebase-tools" -ForegroundColor White
    exit 1
}
Write-Host "✅ Firebase CLI found: $firebaseVersion" -ForegroundColor Green
Write-Host ""

# Check if user is logged in
Write-Host "Checking Firebase authentication..." -ForegroundColor Yellow
firebase projects:list 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Not logged in to Firebase. Logging in..." -ForegroundColor Yellow
    firebase login
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to log in to Firebase" -ForegroundColor Red
        exit 1
    }
}
Write-Host "✅ Firebase authentication successful" -ForegroundColor Green
Write-Host ""

# Display current project
Write-Host "Getting current Firebase project..." -ForegroundColor Yellow
$currentProject = firebase use 2>&1 | Select-String "Active Project:" | ForEach-Object { $_.ToString().Split(':')[1].Trim() }
if ($currentProject) {
    Write-Host "📌 Current project: $currentProject" -ForegroundColor Cyan
} else {
    Write-Host "⚠️  No project selected. Please select a project:" -ForegroundColor Yellow
    firebase use
}
Write-Host ""

# Ask for confirmation
Write-Host "This will deploy:" -ForegroundColor Yellow
Write-Host "  1. Firestore Security Rules" -ForegroundColor White
Write-Host "  2. Firestore Indexes" -ForegroundColor White
Write-Host ""
$confirmation = Read-Host "Do you want to continue? (y/n)"
if ($confirmation -ne 'y') {
    Write-Host "❌ Deployment cancelled" -ForegroundColor Red
    exit 0
}
Write-Host ""

# Deploy Firestore rules
Write-Host "📜 Deploying Firestore Security Rules..." -ForegroundColor Yellow
firebase deploy --only firestore:rules
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Firestore rules deployed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to deploy Firestore rules" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Deploy Firestore indexes
Write-Host "📇 Deploying Firestore Indexes..." -ForegroundColor Yellow
firebase deploy --only firestore:indexes
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Firestore indexes deployed successfully!" -ForegroundColor Green
    Write-Host "⏳ Note: Indexes may take a few minutes to build in Firebase Console" -ForegroundColor Yellow
} else {
    Write-Host "❌ Failed to deploy Firestore indexes" -ForegroundColor Red
    exit 1
}
Write-Host ""

Write-Host "🎉 Firebase configuration deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Check Firebase Console to verify indexes are building" -ForegroundColor White
Write-Host "  2. Test the Academic Management features" -ForegroundColor White
Write-Host "  3. Monitor Firestore usage in Firebase Console" -ForegroundColor White
