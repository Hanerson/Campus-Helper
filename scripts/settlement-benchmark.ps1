#requires -Version 7
param([int]$Port=18081, [ValidatePattern('^[a-z0-9-]+$')][string]$Project='ch-bench-v1')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$out=Join-Path $root "backend/target/review-$([guid]::NewGuid())"
$tp="http://127.0.0.1:17321/api/projects/$Project"
$url="http://127.0.0.1:$Port/__error-lab/settlements/preview"
$cases=@(
    ,@(100,'A:1,a:1,B:1,C:0',200,'a=50,b=50')
    ,@(100,'A:0,a:1,B:1',500,'')
    ,@(100,'A:0,B:0',500,'')
    ,@(100,'A:1,B:1,C:1',500,'')
    ,@(101,'A:1,B:1',200,'a=51,b=51')
    ,@(102,'A:1,B:1,C:1',200,'a=34,b=34,c=34')
)
$ids=@()
foreach($case in $cases){
    $cents,$roster,$status,$expected=$case
    $id=[guid]::NewGuid().ToString()
    $r=Invoke-WebRequest "${url}?cents=$cents&roster=$roster" -Headers @{'X-TracePulse-Request-Id'=$id} -SkipHttpErrorCheck -TimeoutSec 8
    $actual=''
    if($r.StatusCode -eq 200){
        $actual=(($r.Content | ConvertFrom-Json).shares | ForEach-Object { "$($_.account)=$([decimal]$_.amount * 100 -as [int])" }) -join ','
    }
    Write-Host "$roster / $cents => $($r.StatusCode) $actual"
    if($r.StatusCode -ne $status -or $actual -cne $expected){throw "Unexpected response for $roster"}
    if($status -eq 500){$ids+=$id}
}
for($i=0;$i -lt 12;$i++){
    Start-Sleep -Milliseconds 500
    $issues=Invoke-RestMethod "$tp/issues" -SkipHttpErrorCheck -TimeoutSec 5
    $events=@(foreach($issue in $issues.items){
        (Invoke-RestMethod "$tp/issues/$($issue.id)/events" -TimeoutSec 5).items |
            Where-Object { $_.snapshot.clientRequestId -in $ids } |
            ForEach-Object { $_.snapshot }
    })
    if(@($events.clientRequestId | Sort-Object -Unique).Count -eq $ids.Count){break}
}
if($events.Count -ne 3 -or @($events.clientRequestId | Sort-Object -Unique).Count -ne 3){throw "Expected 3 correlated snapshots, got $($events.Count)"}
foreach($arm in 'A','B'){
    New-Item -ItemType Directory -Path "$out/$arm" -Force | Out-Null
    Copy-Item "$root/backend/src/main/java/com/campushelper/settlement/*.java","$root/docs/settlement-review.md" "$out/$arm"
}
$events | ConvertTo-Json -Depth 30 | Set-Content "$out/B/snapshots.json"
Write-Host "Matched 3 snapshots. Review packets in $out"
