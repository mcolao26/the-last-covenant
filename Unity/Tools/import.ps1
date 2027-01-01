param(
    [string]$Source = 'C:\game\tools\Hunyuan3D\projects\moses-review\limb-review\final\moses.blend',
    [string]$Blender = 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe',
    [switch]$SkipModel
)
$ErrorActionPreference = 'Stop'
$project = Split-Path $PSScriptRoot
$game = Join-Path (Split-Path $project) game
$out = Join-Path $project Assets/Resources
foreach ($cue in 'hit','heavy','swing','strike','shot','jump','water','blast','parry','ko','ult1','fire') {
    Copy-Item -LiteralPath "$game/sound/$cue.mp3" -Destination $out
}
& $Blender --background --factory-startup --python-exit-code 1 --python "$PSScriptRoot/terrain.py" -- "$game/art/red-sea-crossing" "$out"
if ($LASTEXITCODE) { throw 'Terrain conversion failed' }
if (!$SkipModel) {
    & $Blender --background --disable-autoexec $Source --python-exit-code 1 --python "$PSScriptRoot/rig.py"
    if ($LASTEXITCODE) { throw 'Rig export failed' }
}
