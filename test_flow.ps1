$ErrorActionPreference = "Stop"
$baseUrl = "http://127.0.0.1:5000/api/v1"
$email = "user_$(Get-Random)@example.com"
$password = "Password123"

Write-Host "=== TASK MANAGER API TEST ===" -ForegroundColor Cyan
Write-Host "Target: $baseUrl"

# 1. Register
Write-Host "`n[1] Registering a new user ($email)..."
$regBody = @{
    name = "Test User"
    email = $email
    password = $password
} | ConvertTo-Json

try {
    $regResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $regBody -ContentType "application/json"
    Write-Host "SUCCESS: Created user $($regResponse.data.name)" -ForegroundColor Green
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
    # Continue anyway to try login if user exists
}

# 2. Login
Write-Host "`n[2] Logging in..."
$loginBody = @{
    email = $email
    password = $password
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.accessToken
    Write-Host "SUCCESS: Received Access Token" -ForegroundColor Green
} catch {
    Write-Host "FAILED: Could not login. Stopping test." -ForegroundColor Red
    exit
}

$headers = @{
    Authorization = "Bearer $token"
}

# 3. Get Profile
Write-Host "`n[3] Verifying Token (Get Profile)..."
try {
    $profile = Invoke-RestMethod -Uri "$baseUrl/auth/me" -Method Get -Headers $headers
    Write-Host "SUCCESS: Authenticated as $($profile.data.email)" -ForegroundColor Green
} catch {
    Write-Host "FAILED: Token invalid" -ForegroundColor Red
}

# 4. Create Task
Write-Host "`n[4] Creating a Task..."
$taskBody = @{
    title = "Complete the API project"
    description = "Use the test script to verify endpoints"
    priority = "high"
    dueDate = (Get-Date).AddDays(7)
} | ConvertTo-Json

try {
    $task = Invoke-RestMethod -Uri "$baseUrl/tasks" -Method Post -Body $taskBody -ContentType "application/json" -Headers $headers
    Write-Host "SUCCESS: Task '$($task.data.title)' created with ID $($task.data._id)" -ForegroundColor Green
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}

# 5. Get Tasks
Write-Host "`n[5] Listing User Tasks..."
try {
    $tasks = Invoke-RestMethod -Uri "$baseUrl/tasks" -Method Get -Headers $headers
    Write-Host "SUCCESS: Found $($tasks.count) tasks:" -ForegroundColor Green
    $tasks.data | Select-Object title, priority, status | Format-Table -AutoSize
} catch {
    Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
}
