[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidateSet("new", "launch")]
    [string]$Action,

    [string]$Name = "site",

    [string]$WorkspaceRoot,

    [switch]$NoOpenCode
)

$ErrorActionPreference = "Stop"

function Get-WorkspaceRoot {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    return (Resolve-Path -LiteralPath $Path).Path
}

function Assert-SiteName {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Value
    )

    if ($Value -notmatch '^[A-Za-z0-9._-]+$') {
        throw "Site name '$Value' is invalid. Use only letters, numbers, dots, dashes, or underscores."
    }
}

function Get-CommandPath {
    param(
        [Parameter(Mandatory = $true)]
        [string]$CommandName
    )

    $command = Get-Command -Name $CommandName -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -eq $command) {
        return $null
    }

    return $command.Source
}

function Ensure-Command {
    param(
        [Parameter(Mandatory = $true)]
        [string]$CommandName,

        [Parameter(Mandatory = $true)]
        [string]$InstallHint
    )

    $path = Get-CommandPath -CommandName $CommandName
    if ($null -eq $path) {
        throw "$CommandName is required. $InstallHint"
    }

    return $path
}

function Invoke-External {
    param(
        [Parameter(Mandatory = $true)]
        [string]$FilePath,

        [Parameter(Mandatory = $true)]
        [string[]]$Arguments,

        [Parameter(Mandatory = $true)]
        [string]$WorkingDirectory
    )

    Push-Location -LiteralPath $WorkingDirectory
    try {
        & $FilePath @Arguments
        $exitCode = if ($null -ne $LASTEXITCODE) { [int]$LASTEXITCODE } else { 0 }
        if ($exitCode -ne 0) {
            throw "Command failed with exit code ${exitCode}: $FilePath $($Arguments -join ' ')"
        }
    }
    finally {
        Pop-Location
    }
}

function Ensure-Directory {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )

    if (-not (Test-Path -LiteralPath $Path)) {
        New-Item -ItemType Directory -Path $Path -Force | Out-Null
    }
}

function Get-State {
    param(
        [Parameter(Mandatory = $true)]
        [string]$StatePath
    )

    if (-not (Test-Path -LiteralPath $StatePath)) {
        return $null
    }

    try {
        return Get-Content -LiteralPath $StatePath -Raw | ConvertFrom-Json
    }
    catch {
        Remove-Item -LiteralPath $StatePath -Force -ErrorAction SilentlyContinue
        return $null
    }
}

function Save-State {
    param(
        [Parameter(Mandatory = $true)]
        [string]$StatePath,

        [Parameter(Mandatory = $true)]
        [psobject]$State
    )

    Ensure-Directory -Path (Split-Path -Parent $StatePath)
    $State | ConvertTo-Json | Set-Content -LiteralPath $StatePath -Encoding UTF8
}

function Remove-StateArtifacts {
    param(
        [Parameter(Mandatory = $true)]
        [string]$StatePath,

        [Parameter(Mandatory = $true)]
        [string]$LogPath
    )

    if (Test-Path -LiteralPath $StatePath) {
        Remove-Item -LiteralPath $StatePath -Force
    }

    if (Test-Path -LiteralPath $LogPath) {
        Remove-Item -LiteralPath $LogPath -Force
    }
}

function Get-SiteUrlFromLog {
    param(
        [Parameter(Mandatory = $true)]
        [string]$LogPath
    )

    if (-not (Test-Path -LiteralPath $LogPath)) {
        return $null
    }

    $content = Get-Content -LiteralPath $LogPath -Raw -ErrorAction SilentlyContinue
    if ([string]::IsNullOrWhiteSpace($content)) {
        return $null
    }

    $plainText = [regex]::Replace($content, '\x1B\[[0-9;]*[A-Za-z]', '')
    $urlMatch = [regex]::Match($plainText, 'https?://(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]):\d+/?')
    if ($urlMatch.Success) {
        return $urlMatch.Value
    }

    return $null
}

function Get-ProcessByIdSafe {
    param(
        [Parameter(Mandatory = $true)]
        [int]$Id
    )

    return Get-Process -Id $Id -ErrorAction SilentlyContinue
}

function Wait-ForDevServerUrl {
    param(
        [Parameter(Mandatory = $true)]
        [int]$ProcessId,

        [Parameter(Mandatory = $true)]
        [string]$LogPath,

        [int]$TimeoutSeconds = 60
    )

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)

    do {
        Start-Sleep -Milliseconds 500

        $url = Get-SiteUrlFromLog -LogPath $LogPath
        if ($null -ne $url) {
            return $url
        }

        $runningProcess = Get-ProcessByIdSafe -Id $ProcessId
        if ($null -eq $runningProcess) {
            $tail = if (Test-Path -LiteralPath $LogPath) {
                (Get-Content -LiteralPath $LogPath -Tail 20 -ErrorAction SilentlyContinue) -join [Environment]::NewLine
            }
            else {
                "No log output captured."
            }

            throw "The dev server exited before reporting a URL.`n$tail"
        }
    } while ((Get-Date) -lt $deadline)

    throw "Timed out waiting for the dev server URL. Check $LogPath for details."
}

function Ensure-SiteScaffolded {
    param(
        [Parameter(Mandatory = $true)]
        [string]$WorkspaceRootPath,

        [Parameter(Mandatory = $true)]
        [string]$SiteName,

        [Parameter(Mandatory = $true)]
        [string]$SitePath,

        [Parameter(Mandatory = $true)]
        [string]$NpmPath
    )

    $packageJsonPath = Join-Path $SitePath "package.json"
    if (Test-Path -LiteralPath $packageJsonPath) {
        Write-Host "Using existing site at $SitePath"
        return
    }

    if (Test-Path -LiteralPath $SitePath) {
        throw "Target path exists but does not look like a Vite app: $SitePath"
    }

    Write-Host "Scaffolding a React + Vite app in $SitePath"
    Invoke-External -FilePath $NpmPath -Arguments @("exec", "--yes", "create-vite@latest", $SiteName, "--", "--template", "react") -WorkingDirectory $WorkspaceRootPath
}

function Ensure-DependenciesInstalled {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SitePath,

        [Parameter(Mandatory = $true)]
        [string]$NpmPath
    )

    $nodeModulesPath = Join-Path $SitePath "node_modules"
    if (Test-Path -LiteralPath $nodeModulesPath) {
        Write-Host "Dependencies already installed."
        return
    }

    Write-Host "Installing dependencies in $SitePath"
    Invoke-External -FilePath $NpmPath -Arguments @("install") -WorkingDirectory $SitePath
}

function Open-InVSCode {
    param(
        [Parameter(Mandatory = $true)]
        [string]$CodePath,

        [Parameter(Mandatory = $true)]
        [string]$SitePath
    )

    & $CodePath $SitePath | Out-Null
    $exitCode = if ($null -ne $LASTEXITCODE) { [int]$LASTEXITCODE } else { 0 }
    if ($exitCode -ne 0) {
        throw "Failed to open Visual Studio Code for $SitePath"
    }
}

function Start-OrReuseDevServer {
    param(
        [Parameter(Mandatory = $true)]
        [string]$SiteName,

        [Parameter(Mandatory = $true)]
        [string]$SitePath,

        [Parameter(Mandatory = $true)]
        [string]$NpmPath,

        [Parameter(Mandatory = $true)]
        [string]$StatePath,

        [Parameter(Mandatory = $true)]
        [string]$LogPath
    )

    $existingState = Get-State -StatePath $StatePath
    if ($null -ne $existingState -and $null -ne $existingState.Pid) {
        $existingProcess = Get-ProcessByIdSafe -Id ([int]$existingState.Pid)
        if ($null -ne $existingProcess) {
            $existingUrl = Wait-ForDevServerUrl -ProcessId $existingProcess.Id -LogPath $LogPath -TimeoutSeconds 10
            return [pscustomobject]@{
                Url    = $existingUrl
                Pid    = $existingProcess.Id
                Reused = $true
            }
        }
    }

    Remove-StateArtifacts -StatePath $StatePath -LogPath $LogPath

    $escapedSitePath = $SitePath.Replace('"', '""')
    $escapedNpmPath = $NpmPath.Replace('"', '""')
    $escapedLogPath = $LogPath.Replace('"', '""')
    $commandText = "cd /d ""$escapedSitePath"" && ""$escapedNpmPath"" run dev -- --host 127.0.0.1 > ""$escapedLogPath"" 2>&1"

    $process = Start-Process -FilePath "cmd.exe" -ArgumentList "/d", "/c", $commandText -WorkingDirectory $SitePath -WindowStyle Hidden -PassThru
    $state = [pscustomobject]@{
        Name      = $SiteName
        AppPath   = $SitePath
        LogPath   = $LogPath
        Pid       = $process.Id
        StartedAt = (Get-Date).ToString("o")
    }
    Save-State -StatePath $StatePath -State $state

    $url = Wait-ForDevServerUrl -ProcessId $process.Id -LogPath $LogPath
    $state | Add-Member -NotePropertyName Url -NotePropertyValue $url -Force
    Save-State -StatePath $StatePath -State $state

    return [pscustomobject]@{
        Url    = $url
        Pid    = $process.Id
        Reused = $false
    }
}

Assert-SiteName -Value $Name

if ([string]::IsNullOrWhiteSpace($WorkspaceRoot)) {
    $WorkspaceRoot = Join-Path $PSScriptRoot ".."
}

$workspaceRootPath = Get-WorkspaceRoot -Path $WorkspaceRoot
$sitePath = Join-Path $workspaceRootPath $Name
$stateRoot = Join-Path $workspaceRootPath ".site-state"
$statePath = Join-Path $stateRoot "$Name.json"
$logPath = Join-Path $stateRoot "$Name.log"

$null = Ensure-Command -CommandName "node.exe" -InstallHint "Install Node.js and make sure it is on PATH."
$npmPath = Ensure-Command -CommandName "npm.cmd" -InstallHint "Install Node.js and make sure npm.cmd is on PATH."
$codePath = $null
if (-not $NoOpenCode) {
    $codePath = Ensure-Command -CommandName "code.cmd" -InstallHint "Install Visual Studio Code and enable the 'code' command in PATH."
}

switch ($Action) {
    "new" {
        Ensure-SiteScaffolded -WorkspaceRootPath $workspaceRootPath -SiteName $Name -SitePath $sitePath -NpmPath $npmPath
        Ensure-DependenciesInstalled -SitePath $sitePath -NpmPath $npmPath
        Write-Host "Site '$Name' is ready at $sitePath"
    }
    "launch" {
        Ensure-SiteScaffolded -WorkspaceRootPath $workspaceRootPath -SiteName $Name -SitePath $sitePath -NpmPath $npmPath
        Ensure-DependenciesInstalled -SitePath $sitePath -NpmPath $npmPath

        if (-not $NoOpenCode) {
            Open-InVSCode -CodePath $codePath -SitePath $sitePath
        }

        $launchResult = Start-OrReuseDevServer -SiteName $Name -SitePath $sitePath -NpmPath $npmPath -StatePath $statePath -LogPath $logPath
        if ($launchResult.Reused) {
            Write-Host "Reusing the running dev server for '$Name'."
        }
        else {
            Write-Host "Started a new dev server for '$Name'."
        }

        Write-Host "Local URL: $($launchResult.Url)"
        Write-Host "Log file: $logPath"
    }
}
