#requires -Version 7
param([int]$Port=18081)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$out=Join-Path $root "backend/target/review-$([guid]::NewGuid())"
$url="http://127.0.0.1:$Port/__error-lab/settlements/preview"
$cases=@(
    ,@(100,'A:1,a:1,B:1,C:0',200,'a=50,b=50')
    ,@(100,'A:0,a:1,B:1',500,'')
    ,@(100,'A:0,B:0',500,'')
    ,@(100,'A:1,B:1,C:1',500,'')
    ,@(101,'A:1,B:1',200,'a=51,b=51')
    ,@(102,'A:1,B:1,C:1',200,'a=34,b=34,c=34')
)
foreach($case in $cases){
    $cents,$roster,$status,$expected=$case
    $r=Invoke-WebRequest "${url}?cents=$cents&roster=$roster" -SkipHttpErrorCheck -TimeoutSec 8
    $actual=''
    if($r.StatusCode -eq 200){
        $actual=(($r.Content | ConvertFrom-Json).shares | ForEach-Object { "$($_.account)=$([decimal]$_.amount * 100 -as [int])" }) -join ','
    }
    Write-Host "$roster / $cents => $($r.StatusCode) $actual"
    if($r.StatusCode -ne $status -or $actual -cne $expected){throw "Unexpected response for $roster"}
}
New-Item -ItemType Directory -Path $out | Out-Null
Copy-Item "$root/backend/src/main/java/com/campushelper/settlement/*.java","$root/docs/settlement-review.md" $out
Write-Host "6 cases verified. Review packet in $out"
