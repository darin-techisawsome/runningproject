<#
  Sets a mock GPS location on the currently running Android emulator, so location-dependent
  screens (Track and Discover, loot proximity, run tracking) work without real GPS hardware.

  Why this exists: the emulator's own built-in GPS simulation (Extended Controls' Location tab,
  and the `emulator` console's `geo fix` command) does not reliably reach the guest OS's location
  stack on this AVD. This script uses Android's own OS-level mock-location API instead
  (`cmd location providers`), which Google Play Services' Fused Location Provider does read -
  confirmed working via `dumpsys location`.

  Usage:
    .\scripts\mock-location.ps1                              # auto-detects your real location via IP geolocation
    .\scripts\mock-location.ps1 -Lat 37.7599 -Lon -122.4148   # explicit override (e.g. to land near the mock loot data)

  Run this any time after the emulator (re)boots, before opening the Track and Discover screen.
  The mock state is runtime-only - it resets on every emulator restart.

  Note: auto-detected location is IP-based (city-level accuracy, not exact) and won't line up
  with this project's mock loot data, which is anchored around Mission District, SF - pass
  -Lat 37.7599 -Lon -122.4148 explicitly if you want loot to actually show up nearby.
#>
param(
  [double]$Lat,
  [double]$Lon
)

if (-not $PSBoundParameters.ContainsKey('Lat')) {
  try {
    $geo = Invoke-RestMethod -Uri "http://ip-api.com/json/" -TimeoutSec 5
    $Lat = $geo.lat
    $Lon = $geo.lon
    Write-Host "Auto-detected location: $($geo.city), $($geo.regionName) ($Lat, $Lon)"
  } catch {
    Write-Host "Could not auto-detect location (offline?) - falling back to Mission District, SF."
    $Lat = 37.7599
    $Lon = -122.4148
  }
}

$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
if (-not (Test-Path $adb)) { $adb = "adb" }

& $adb start-server | Out-Null

& $adb shell appops set android android:mock_location allow | Out-Null

& $adb shell cmd location providers add-test-provider gps --requiresSatellite 2>$null | Out-Null
& $adb shell cmd location providers add-test-provider network --requiresNetwork 2>$null | Out-Null
& $adb shell cmd location providers set-test-provider-enabled gps true | Out-Null
& $adb shell cmd location providers set-test-provider-enabled network true | Out-Null

& $adb shell cmd location providers set-test-provider-location gps --location "$Lat,$Lon" --accuracy 5
& $adb shell cmd location providers set-test-provider-location network --location "$Lat,$Lon" --accuracy 20

Write-Host "Mock location set to $Lat, $Lon"
