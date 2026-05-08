#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Update Firebase Configuration in .env file
.DESCRIPTION
    This script helps you update your Firebase credentials in the .env file
    Get your credentials from: https://console.firebase.google.com
.EXAMPLE
    .\update-firebase-config.ps1
#>

$envPath = "$PSScriptRoot\client\.env"

Write-Host "`n" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Firebase Configuration Update Tool" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "`nThis script will help you update your Firebase configuration.`n" -ForegroundColor Yellow

Write-Host "Instructions:" -ForegroundColor Green
Write-Host "1. Go to https://console.firebase.google.com" -ForegroundColor White
Write-Host "2. Open your project settings" -ForegroundColor White
Write-Host "3. Find your Web app configuration" -ForegroundColor White
Write-Host "4. Copy the values and paste them here`n" -ForegroundColor White

# Get API Key
$apiKey = Read-Host "Enter FIREBASE_API_KEY (starts with 'AIza')"
if ([string]::IsNullOrWhiteSpace($apiKey)) {
    Write-Host "API Key cannot be empty!" -ForegroundColor Red
    exit 1
}

# Get Auth Domain
$authDomain = Read-Host "Enter FIREBASE_AUTH_DOMAIN (format: project-name.firebaseapp.com)"
if ([string]::IsNullOrWhiteSpace($authDomain)) {
    Write-Host "Auth Domain cannot be empty!" -ForegroundColor Red
    exit 1
}

# Get Database URL
$databaseUrl = Read-Host "Enter FIREBASE_DATABASE_URL (starts with https://)"
if ([string]::IsNullOrWhiteSpace($databaseUrl)) {
    Write-Host "Database URL cannot be empty!" -ForegroundColor Red
    exit 1
}

# Get Project ID
$projectId = Read-Host "Enter FIREBASE_PROJECT_ID"
if ([string]::IsNullOrWhiteSpace($projectId)) {
    Write-Host "Project ID cannot be empty!" -ForegroundColor Red
    exit 1
}

# Get Storage Bucket
$storageBucket = Read-Host "Enter FIREBASE_STORAGE_BUCKET (format: project-name.firebasestorage.app)"
if ([string]::IsNullOrWhiteSpace($storageBucket)) {
    Write-Host "Storage Bucket cannot be empty!" -ForegroundColor Red
    exit 1
}

# Get Messaging Sender ID
$messagingSenderId = Read-Host "Enter FIREBASE_MESSAGING_SENDER_ID (numeric value)"
if ([string]::IsNullOrWhiteSpace($messagingSenderId)) {
    Write-Host "Messaging Sender ID cannot be empty!" -ForegroundColor Red
    exit 1
}

# Get App ID
$appId = Read-Host "Enter FIREBASE_APP_ID"
if ([string]::IsNullOrWhiteSpace($appId)) {
    Write-Host "App ID cannot be empty!" -ForegroundColor Red
    exit 1
}

# Create .env content
$envContent = @"
REACT_APP_FIREBASE_API_KEY=$apiKey
REACT_APP_FIREBASE_AUTH_DOMAIN=$authDomain
REACT_APP_FIREBASE_DATABASE_URL=$databaseUrl
REACT_APP_FIREBASE_PROJECT_ID=$projectId
REACT_APP_FIREBASE_STORAGE_BUCKET=$storageBucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=$messagingSenderId
REACT_APP_FIREBASE_APP_ID=$appId

REACT_APP_API_URL=http://localhost:5000/api
GENERATE_SOURCEMAP=false
"@

# Save to file
try {
    Set-Content -Path $envPath -Value $envContent -Encoding UTF8
    Write-Host "`n✅ Successfully updated $envPath" -ForegroundColor Green
    Write-Host "`nConfiguration saved:" -ForegroundColor Cyan
    Write-Host "  Project ID: $projectId" -ForegroundColor White
    Write-Host "  Auth Domain: $authDomain" -ForegroundColor White
    
    Write-Host "`n⚠️  IMPORTANT NEXT STEPS:" -ForegroundColor Yellow
    Write-Host "1. Stop React dev server (Ctrl+C)" -ForegroundColor White
    Write-Host "2. In Firebase Console:" -ForegroundColor White
    Write-Host "   - Go to Authentication" -ForegroundColor White
    Write-Host "   - Enable Google sign-in" -ForegroundColor White
    Write-Host "   - Add 'localhost' to authorized domains" -ForegroundColor White
    Write-Host "3. Restart React: npm start (in client folder)" -ForegroundColor White
    Write-Host "4. Test Google login at http://localhost:3000/login/customer" -ForegroundColor White
    
    Write-Host "`n✨ Configuration complete!" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Error updating configuration: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n"
