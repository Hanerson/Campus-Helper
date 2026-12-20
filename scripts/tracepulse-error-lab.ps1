[CmdletBinding()]
param(
    [string]$BaseUrl = 'http://localhost:8081',
    [string]$TracePulseUrl = 'http://127.0.0.1:17321',
    [string]$ProjectId = 'campus-helper',
    [switch]$SkipTracePulse
)

$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$base = $BaseUrl.TrimEnd('/')
$tp = $TracePulseUrl.TrimEnd('/')

$scenarios = @(
    [pscustomobject]@{ Name = 'ping'; Method = 'GET'; Path = '/__error-lab/ping'; Expected = 200; Body = $null },
    [pscustomobject]@{ Name = 'controller-runtime'; Method = 'GET'; Path = '/__error-lab/controller/runtime'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'controller-checked'; Method = 'GET'; Path = '/__error-lab/controller/checked'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'business-not-found'; Method = 'GET'; Path = '/__error-lab/business/not-found'; Expected = 404; Body = $null },
    [pscustomobject]@{ Name = 'business-forbidden'; Method = 'GET'; Path = '/__error-lab/business/forbidden'; Expected = 403; Body = $null },
    [pscustomobject]@{ Name = 'business-conflict'; Method = 'GET'; Path = '/__error-lab/business/conflict'; Expected = 409; Body = $null },
    [pscustomobject]@{ Name = 'business-invalid-transition'; Method = 'GET'; Path = '/__error-lab/business/invalid-transition'; Expected = 409; Body = $null },
    [pscustomobject]@{ Name = 'bad-argument'; Method = 'GET'; Path = '/__error-lab/bad-argument'; Expected = 400; Body = $null },
    [pscustomobject]@{ Name = 'validation-type-mismatch'; Method = 'GET'; Path = '/__error-lab/validation/type-mismatch?count=abc'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'validation-missing-param'; Method = 'GET'; Path = '/__error-lab/validation/missing-param'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'validation-body'; Method = 'POST'; Path = '/__error-lab/validation/body'; Expected = 400; Body = '{"name":"","count":0}' },
    [pscustomobject]@{ Name = 'json-malformed'; Method = 'POST'; Path = '/__error-lab/json/malformed'; Expected = 500; Body = '{"name":' },
    [pscustomobject]@{ Name = 'service-nested'; Method = 'GET'; Path = '/__error-lab/service/nested'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'db-bad-sql'; Method = 'GET'; Path = '/__error-lab/db/bad-sql'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'response-unserializable'; Method = 'GET'; Path = '/__error-lab/response/unserializable'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'redaction'; Method = 'GET'; Path = '/__error-lab/redaction'; Expected = 400; Body = $null },
    [pscustomobject]@{ Name = 'deep-stack-40'; Method = 'GET'; Path = '/__error-lab/deep-stack?depth=40'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'handled-200'; Method = 'GET'; Path = '/__error-lab/handled/200'; Expected = 200; Body = $null },
    [pscustomobject]@{ Name = 'swallowed-in-controller'; Method = 'GET'; Path = '/__error-lab/swallowed'; Expected = 200; Body = $null },
    [pscustomobject]@{ Name = 'interceptor'; Method = 'GET'; Path = '/__error-lab/interceptor'; Expected = 500; Body = $null },
    [pscustomobject]@{ Name = 'filter-boundary'; Method = 'GET'; Path = '/__error-lab/filter'; Expected = 401; Body = $null }
)

function Get-TracePulseOverview {
    try {
        $raw = & curl.exe -s -m 5 "$tp/api/projects/$ProjectId/overview" 2>$null
        if ($LASTEXITCODE -ne 0 -or -not $raw) { return $null }
        return ($raw | Out-String | ConvertFrom-Json)
    } catch {
        return $null
    }
}

$before = $null
if (-not $SkipTracePulse) {
    $before = Get-TracePulseOverview
    if ($null -ne $before) {
        Write-Host ("TracePulse before: totalIssues={0} unresolved={1} totalEvents={2}" -f $before.totalIssues, $before.unresolvedIssues, $before.totalEvents)
    } else {
        Write-Warning "TracePulse overview unavailable at $tp; HTTP checks only."
    }
}

$results = @()
foreach ($scenario in $scenarios) {
    $outFile = Join-Path $env:TEMP ("tp-error-lab-" + $scenario.Name + ".out")
    if ($null -ne $scenario.Body) {
        $bodyFile = Join-Path $env:TEMP ("tp-error-lab-" + $scenario.Name + ".body")
        [System.IO.File]::WriteAllText($bodyFile, $scenario.Body, $utf8)
        $statusText = & curl.exe -s -m 15 -o $outFile -w '%{http_code}' -X $scenario.Method -H 'Content-Type: application/json' --data-binary "@$bodyFile" ($base + $scenario.Path)
    } else {
        $statusText = & curl.exe -s -m 15 -o $outFile -w '%{http_code}' -X $scenario.Method ($base + $scenario.Path)
    }
    $status = 0
    [void][int]::TryParse((($statusText | Out-String).Trim()), [ref]$status)
    $results += [pscustomobject]@{
        Scenario = $scenario.Name
        Method   = $scenario.Method
        Http     = $status
        Expected = $scenario.Expected
        Result   = $(if ($status -eq $scenario.Expected) { 'PASS' } else { 'FAIL' })
    }
}

$results | Format-Table -AutoSize | Out-String -Width 200 | Write-Host
$failed = @($results | Where-Object { $_.Result -ne 'PASS' })
Write-Host ("HTTP checks: {0}/{1} passed." -f ($results.Count - $failed.Count), $results.Count)

if (-not $SkipTracePulse) {
    Start-Sleep -Seconds 2
    $after = Get-TracePulseOverview
    if ($null -ne $after) {
        Write-Host ("TracePulse after : totalIssues={0} unresolved={1} totalEvents={2}" -f $after.totalIssues, $after.unresolvedIssues, $after.totalEvents)
        if ($null -ne $before) {
            Write-Host ("Delta            : totalIssues={0} totalEvents={1}" -f ($after.totalIssues - $before.totalIssues), ($after.totalEvents - $before.totalEvents))
            Write-Host "First run expects +18 issues and +18 events. Later runs normally add 0 issues and +18 events."
        }
    }
}

if ($failed.Count -gt 0) { exit 1 }
