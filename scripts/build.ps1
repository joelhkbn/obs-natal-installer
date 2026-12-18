[CmdletBinding()]
param()
$ErrorActionPreference='Stop'
Set-StrictMode -Version Latest
$root=Split-Path -Parent $PSScriptRoot
$csc=Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
if(!(Test-Path -LiteralPath $csc)){throw 'Windows 64-bit with .NET Framework compiler is required.'}
$out=Join-Path $root ('out/build-'+[DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss-fff'))
$pkg=Join-Path $out 'package'
$data=Join-Path $pkg 'Data'
foreach($dir in $out,$pkg,$data,(Join-Path $data 'assets'),(Join-Path $data 'assets/stock')){New-Item -ItemType Directory -Path $dir -Force | Out-Null}
$allowed=@('background.html','bug.html','countdown.html','graphics.js','logo.html','title.html','style.css',
    'assets\mark.svg','assets\cinzel.ttf','assets\cinzel.txt','assets\greatvibes.ttf','assets\greatvibes.txt','assets\stock\KREDIT.md','assets\stock\stock0.jpg','assets\stock\stock1.jpg','assets\stock\stock2.jpg',
    'assets\stock\stock4.jpg','assets\stock\stock6.jpg','assets\stock\stock9.jpg','assets\stock\malam-natal-composite.jpg')
Push-Location -LiteralPath $root
try { node .\scripts\render-countdown.mjs; if($LASTEXITCODE -ne 0){throw 'Countdown render failed.'} } finally { Pop-Location }
$manifest=[ordered]@{}
foreach($f in $allowed){
    $source=Join-Path (Join-Path $root 'media') $f
    $target=Join-Path $data $f
    Copy-Item -LiteralPath $source -Destination $target
    $manifest[$f]=(Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
}
$video='Countdown-Natal-5-Menit.mp4'
Copy-Item -LiteralPath (Join-Path $root ('out/video/'+$video)) -Destination (Join-Path $data $video)
$manifest[$video]=(Get-FileHash -LiteralPath (Join-Path $data $video) -Algorithm SHA256).Hash
Copy-Item -LiteralPath (Join-Path $root 'README.md') -Destination (Join-Path $pkg 'BACA DULU.md')
$encoded=New-Object System.Text.UTF8Encoding($false)
$manifestPath=Join-Path $out 'manifest.json'
[IO.File]::WriteAllText($manifestPath,($manifest|ConvertTo-Json -Compress),$encoded)
$template=Join-Path $root 'template/scenes.json'
$targetExe=Join-Path $pkg 'Pasang-Natal-OBS-v3.0.1-x64.exe'
$resources=@(foreach($key in $manifest.Keys){
    $file=Join-Path $data $key
    $resourceName='payload.'+$key.Replace([char]92,'/')
    "/resource:$file,$resourceName"
})
& $csc /nologo /target:winexe /platform:x64 "/out:$targetExe" /reference:System.Web.Extensions.dll /reference:System.Windows.Forms.dll "/resource:$template,template" "/resource:$manifestPath,manifest" @resources (Join-Path $root 'src/Installer.cs')
if($LASTEXITCODE -ne 0){throw 'Installer compilation failed.'}
$hash=(Get-FileHash -LiteralPath $targetExe -Algorithm SHA256).Hash.ToLowerInvariant()
$videoHash=$manifest[$video].ToLowerInvariant()
$exeName=Split-Path -Leaf $targetExe
[IO.File]::WriteAllText((Join-Path $out 'SHA256SUMS.txt'),("$hash  $exeName"+[Environment]::NewLine+"$videoHash  $video"+[Environment]::NewLine),$encoded)
Write-Host "Package: $pkg"
Write-Host "$hash  $targetExe"
