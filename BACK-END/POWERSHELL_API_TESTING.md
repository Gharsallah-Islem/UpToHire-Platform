# 🔧 PowerShell API Testing Guide - UtopiaHire Backend

## ✅ Verified Working Endpoints

### 1. Health Check ✅
```powershell
Invoke-WebRequest -Uri http://localhost:8080/api/health -Method GET
```

**Response:**
```json
{
  "service": "UtopiaHire Backend",
  "version": "1.0.0",
  "status": "UP",
  "timestamp": 1760834534986
}
```

### 2. Login (Authentication) ✅
```powershell
Invoke-WebRequest -Uri http://localhost:8080/api/auth/login `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"username":"testuser","password":"password123"}'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzM4NCJ9...",
  "refreshToken": "eyJhbGciOiJIUzM4NCJ9...",
  "username": "testuser",
  "tokenType": "Bearer",
  "expiresIn": 86400000
}
```

### 3. Register New User
```powershell
Invoke-WebRequest -Uri http://localhost:8080/api/auth/register `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"username":"newuser","email":"new@example.com","password":"newpassword123"}'
```

### 4. Refresh Token
```powershell
Invoke-WebRequest -Uri http://localhost:8080/api/auth/refresh `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"refreshToken":"YOUR_REFRESH_TOKEN_HERE"}'
```

---

## 🔐 Testing Protected Endpoints

### Step 1: Save Your Token
```powershell
# Login and save response
$response = Invoke-WebRequest -Uri http://localhost:8080/api/auth/login `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"username":"testuser","password":"password123"}'

# Parse JSON and extract token
$json = $response.Content | ConvertFrom-Json
$token = $json.token

# Display token
Write-Host "Token: $token"
```

### Step 2: Use Token for Protected Endpoints
```powershell
# Process Resume (multipart/form-data)
Invoke-WebRequest -Uri http://localhost:8080/api/process `
  -Method POST `
  -Headers @{"Authorization"="Bearer $token"} `
  -Form @{
    resume = Get-Item "C:\path\to\your\resume.pdf"
    language = "en"
  }
```

### Alternative: Manual Token Usage
```powershell
$token = "eyJhbGciOiJIUzM4NCJ9.YOUR_ACTUAL_TOKEN_HERE"

Invoke-WebRequest -Uri http://localhost:8080/api/process `
  -Method POST `
  -Headers @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "multipart/form-data"
  } `
  -Form @{
    resume = Get-Item "C:\path\to\resume.pdf"
    language = "en"
  }
```

---

## 📊 Pretty Print JSON Responses

```powershell
# Method 1: Using ConvertFrom-Json
$response = Invoke-WebRequest -Uri http://localhost:8080/api/health
$response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Method 2: Using Format-List
$response = Invoke-WebRequest -Uri http://localhost:8080/api/auth/login `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"username":"testuser","password":"password123"}'

$response.Content | ConvertFrom-Json | Format-List
```

---

## 🔍 Extract Specific Fields

```powershell
# Get only the token
$response = Invoke-WebRequest -Uri http://localhost:8080/api/auth/login `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"username":"testuser","password":"password123"}'

$token = ($response.Content | ConvertFrom-Json).token
Write-Host "Token: $token"

# Get username
$username = ($response.Content | ConvertFrom-Json).username
Write-Host "Logged in as: $username"
```

---

## 🧪 Complete Test Script

Save this as `test-api.ps1`:

```powershell
# UtopiaHire Backend API Test Script

Write-Host "=== UtopiaHire Backend API Tests ===" -ForegroundColor Cyan

# 1. Test Health Endpoint
Write-Host "`n1. Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri http://localhost:8080/api/health
    Write-Host "✅ Health Check: " -NoNewline -ForegroundColor Green
    Write-Host $health.Content
} catch {
    Write-Host "❌ Health Check Failed: $_" -ForegroundColor Red
}

# 2. Test Login
Write-Host "`n2. Testing Login..." -ForegroundColor Yellow
try {
    $loginResponse = Invoke-WebRequest -Uri http://localhost:8080/api/auth/login `
      -Method POST `
      -Headers @{"Content-Type"="application/json"} `
      -Body '{"username":"testuser","password":"password123"}'
    
    $loginData = $loginResponse.Content | ConvertFrom-Json
    $token = $loginData.token
    
    Write-Host "✅ Login Successful" -ForegroundColor Green
    Write-Host "   Username: $($loginData.username)"
    Write-Host "   Token: $($token.Substring(0, 50))..."
    Write-Host "   Expires In: $($loginData.expiresIn / 1000 / 60 / 60) hours"
} catch {
    Write-Host "❌ Login Failed: $_" -ForegroundColor Red
}

# 3. Test Protected Endpoint (if token exists)
if ($token) {
    Write-Host "`n3. Testing Protected Endpoint..." -ForegroundColor Yellow
    try {
        $processResponse = Invoke-WebRequest -Uri http://localhost:8080/api/process `
          -Method POST `
          -Headers @{"Authorization"="Bearer $token"}
        
        Write-Host "✅ Protected Endpoint Accessible" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Protected Endpoint (Expected - needs file upload): $_" -ForegroundColor Yellow
    }
}

Write-Host "`n=== Tests Complete ===" -ForegroundColor Cyan
```

Run it:
```powershell
.\test-api.ps1
```

---

## 🛠️ Troubleshooting

### Issue: "Invoke-WebRequest : Unable to connect"
**Solution:** Make sure the backend is running:
```powershell
# Check if port 8080 is listening
netstat -ano | findstr :8080

# Or test with Test-NetConnection
Test-NetConnection -ComputerName localhost -Port 8080
```

### Issue: "401 Unauthorized"
**Solution:** Your token expired or is invalid. Login again:
```powershell
# Get new token
$response = Invoke-WebRequest -Uri http://localhost:8080/api/auth/login `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"username":"testuser","password":"password123"}'

$token = ($response.Content | ConvertFrom-Json).token
```

### Issue: "Cannot bind parameter 'Headers'"
**Solution:** Use hashtable syntax for headers:
```powershell
# ❌ Wrong
-Headers "Content-Type: application/json"

# ✅ Correct
-Headers @{"Content-Type"="application/json"}
```

---

## 📝 Notes

- **Default Test User**: `testuser` / `password123`
- **Token Expiration**: 24 hours (86400000 ms)
- **Refresh Token Expiration**: 7 days
- **Base URL**: `http://localhost:8080`
- **Security**: All responses include security headers (X-Frame-Options, X-XSS-Protection, etc.)

---

## 🚀 Next Steps

1. ✅ **Health Check Working**
2. ✅ **Authentication Working**
3. ⏳ **Implement Resume Processing** (POST `/api/process`)
4. ⏳ **Implement Job Matching** (GET `/api/jobs/match`)
5. ⏳ **Implement PDF Download** (GET `/api/process/download/{sessionId}`)

---

*Last Updated: October 19, 2025*
*Backend Version: 1.0.0*
