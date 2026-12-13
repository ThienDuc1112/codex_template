param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('database', 'stop', 'backend', 'frontend', 'check', 'e2e')]
    [string]$Task
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path $PSScriptRoot -Parent
Set-Location $repoRoot

# Read only the known data variables. This file is never executed as shell code.
$localEnvPath = Join-Path $repoRoot '.env'
if (Test-Path -LiteralPath $localEnvPath) {
    foreach ($line in [System.IO.File]::ReadAllLines($localEnvPath)) {
        if ($line -match '^(DB_NAME|DB_USERNAME|DB_PASSWORD|DB_PORT|DB_URL|STAFF_BOOTSTRAP_ENABLED|STAFF_BOOTSTRAP_USERNAME|STAFF_BOOTSTRAP_NAME|STAFF_BOOTSTRAP_PASSWORD|SESSION_COOKIE_SECURE)=(.*)$') {
            if (-not [Environment]::GetEnvironmentVariable($Matches[1], 'Process')) {
                [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2], 'Process')
            }
        }
    }
}

function Assert-ExitCode {
    if ($LASTEXITCODE -ne 0) { throw "Command failed with exit code $LASTEXITCODE" }
}

function Invoke-BackendCheck {
    & "$repoRoot/backend/mvnw.cmd" -f "$repoRoot/backend/pom.xml" -B -ntp verify
    Assert-ExitCode
}

function Invoke-FrontendCommand([string]$ScriptName) {
    Push-Location "$repoRoot/frontend"
    try { & npm.cmd run $ScriptName; Assert-ExitCode } finally { Pop-Location }
}

switch ($Task) {
    'database' { docker compose up -d --wait database; Assert-ExitCode }
    'stop' { docker compose stop database; Assert-ExitCode }
    'backend' {
        & "$repoRoot/backend/mvnw.cmd" -f "$repoRoot/backend/pom.xml" spring-boot:run
        Assert-ExitCode
    }
    'frontend' { Invoke-FrontendCommand 'dev' }
    'check' {
        python -B -m unittest discover -s tools/tests
        Assert-ExitCode
        python -B tools/check_repo.py
        Assert-ExitCode
        Invoke-BackendCheck
        Invoke-FrontendCommand 'check'
    }
    'e2e' { Invoke-FrontendCommand 'test:e2e' }
}
