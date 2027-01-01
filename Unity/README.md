# The Last Covenant Â· Moses benchmark

## Play on this Windows PC

From the repository root run `.\Unity\Builds\Windows\Crossing.exe`, or double-click [Crossing.exe](Builds/Windows/Crossing.exe). Keep the adjacent data directory, DLLs and runtime together. The local build is intentionally ignored by Git. The game starts directly on Red Sea Crossing. Three stocks decide the match. Launch the other Moses past the stage boundaries. Higher damage increases launch speed. Return with jumps and an upward special.

| Action | Keyboard | Standard gamepad |
|---|---|---|
| Move, aim, fast-fall, drop through thin platforms | A / D, W / S | Left stick or D-pad |
| Jump, double jump, climb | Space | South / A |
| Light chain, directional strike | J | West / X |
| Charge and release heavy | Hold K | Hold north / Y |
| Special | L | East / B |
| Guard, parry, direction + dodge | Left Shift | LB |
| Throw | U | RB |
| Revelation at full meter | I | RT |
| Pause and controls | Esc | Start |
| Restart | R | View / Select |
| CPU level 0â€“9 | [ and ] | Keyboard |
| Fill P1 meter, toggle collision outlines | F, H | Keyboard |

**Try the kit.** L alone launches Serpent Staff. A or D + L releases seven locusts. S + L creates Stone Tablets. W + L launches Pillar of Fire and recovers once before landing or grabbing a ledge. Grounded Moses has a 14% knockback reduction. Press F then I to preview Parting of the Red Sea immediately. The crossing starts to change at 26 seconds of simulated combat. Hitstop and cinematics freeze the stage clock. For a stationary partner, lower CPU level to 0 and restart. Pause before changing the level to keep the opponent from acting.

## Rebuild and review

The benchmark defaults to the stylized Moses. See the [character close-up and match captures](REVIEW.md). To regenerate the mesh, run Blender with the command below and refresh the asset links via **Covenant → Refresh stylized Moses** in the Editor. The menu item can also run in batch mode as `BuildCrossing.RefreshMoses`.

~~~powershell
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' --background --factory-startup --python-exit-code 1 --python Unity/Tools/stylized_moses.py
~~~


Use Git LFS for FBX and generated textures. A fresh checkout needs `git lfs pull` if it contains pointer files. The Unity assets and generated [scene](Assets/Scenes/Crossing.unity) are self-contained. The external Blender source is needed only to regenerate the original textured model. Close any Editor using this specific project before batch runs.

From a PowerShell prompt at the repository root, with Unity 6000.3.31f1 and Windows build support installed, run the following.

```powershell
npm.cmd test
node Unity/Tools/traces.cjs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File Unity/Tools/verify.ps1 -Capture
.\Unity\Builds\Windows\Crossing.exe
```

The Node script refreshes the checked-in 420-snapshot baseline from the current local JS. Review changes before accepting a new baseline. Omit that command to compare against the existing snapshots. The verifier stops on failed tests, writes XML and logs under `Unity/Logs` and builds x64. Omit `-Capture` to skip the scripted smoke run. Add `-Regenerate` to recreate the scene and refresh the model references. Supply `-Editor 'path\to\Unity.exe'` to use another installation of the pinned version. For interactive editing open `Unity/` in Unity Hub, load `Assets/Scenes/Crossing.unity` and press Play.

Optional commands for the workstation that holds the source model and the WebGL module follow.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File Unity/Tools/import.ps1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File Unity/Tools/verify.ps1 -WebOnly
```

The import script accepts `-SkipModel`, `-Source` and `-Blender`. It reads existing render passes and effects and exports a weighted FBX without saving over the Blender master. The WebGL check uses `Unity/Builds/WebCheck` so the desktop project retains its active platform. See [architecture and migration sequence](ARCHITECTURE.md) and [validation and comparison](REVIEW.md).
