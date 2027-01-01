param(
    [string]$Editor = 'C:\Program Files\Unity\Hub\Editor\6000.3.31f1\Editor\Unity.exe',
    [switch]$Regenerate,
    [switch]$WebOnly,
    [switch]$Capture
)
$ErrorActionPreference = 'Stop'
$project = Split-Path $PSScriptRoot
$logs = Join-Path $project Logs
[IO.Directory]::CreateDirectory($logs) | Out-Null
function Invoke-CrossingEditor([string]$stage,[string]$flags) {
    $arguments = "-batchmode -nographics -projectPath `"$project`" -logFile `"$logs/$stage.log`" $flags"
    $process = Start-Process -FilePath $Editor -WindowStyle Hidden -ArgumentList $arguments -PassThru -Wait
    if ($process.ExitCode) { throw "$stage failed. See $logs/$stage.log" }
}
if ($WebOnly) {
    # Keep the desktop Library and target intact while evaluating WebGL.
    $scratch = Join-Path $project Builds/WebCheck
    [IO.Directory]::CreateDirectory($scratch) | Out-Null
    foreach ($dir in 'Assets','Packages','ProjectSettings') {
        Copy-Item -LiteralPath (Join-Path $project $dir) -Destination $scratch -Recurse -Force
    }
    $project = $scratch
    Invoke-CrossingEditor WebGL '-buildTarget WebGL -executeMethod BuildCrossing.Web -quit'
    return
}
if ($Regenerate) { Invoke-CrossingEditor generate '-executeMethod BuildCrossing.Generate -quit' }
foreach ($mode in 'EditMode','PlayMode') {
    Invoke-CrossingEditor $mode "-runTests -testPlatform $mode -testResults `"$logs/$mode.xml`""
    [xml]$result = Get-Content -LiteralPath "$logs/$mode.xml" -Raw
    if ($result.'test-run'.result -ne 'Passed' -or [int]$result.'test-run'.passed -lt 1) { throw "$mode failed" }
    Write-Output "$mode passed $($result.'test-run'.passed)"
}
Invoke-CrossingEditor windows '-executeMethod BuildCrossing.Windows -quit'
if ($Capture) {
    $player = Join-Path $project Builds/Windows/Crossing.exe
    $process = Start-Process -FilePath $player -WindowStyle Hidden -PassThru -Wait -ArgumentList "-crossingReview -screen-fullscreen 0 -screen-width 1440 -screen-height 810 -logFile `"$logs/review.log`""
    if ($process.ExitCode -or !(Select-String -LiteralPath "$logs/review.log" -Pattern 'Crossing review complete')) {
        throw "Windows smoke run failed. See $logs/review.log"
    }
}
