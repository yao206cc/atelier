# Fetch public-domain paintings from Wikimedia Commons into public/art/.
# PowerShell is used because Node's fetch does not pick up the system proxy here.
# Images are downscaled to <= 1200px and re-encoded to keep the demo light.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Drawing

$UA = 'PersonalArtStudioDemo/1.0 (design prototype; contact: demo@example.com)'
$headers = @{ 'User-Agent' = $UA }
$targetWidth = 1200

$slots = @(
  @{ key = 'hero';         query = 'portrait of a lady painting 19th century' },
  @{ key = 'hero-small';   query = 'still life flowers painting' },
  @{ key = 'pet';          query = 'dog painting 19th century' },
  @{ key = 'family';       query = 'family portrait painting' },
  @{ key = 'love';         query = 'couple portrait painting' },
  @{ key = 'travel';       query = 'venice painting canal' },
  @{ key = 'interior';     query = 'interior painting room' },
  @{ key = 'garden';       query = 'garden painting flowers' },
  @{ key = 'horse';        query = 'horse painting' },
  @{ key = 'still-life';   query = 'still life painting' },
  @{ key = 'sea';          query = 'seascape painting' },
  @{ key = 'portrait-man'; query = 'portrait of a man painting' }
)

New-Item -ItemType Directory -Force -Path 'public/art' | Out-Null
$picked = [ordered]@{}

function Resize-Jpeg([string]$path, [int]$maxWidth) {
  $image = [System.Drawing.Image]::FromFile($path)
  try {
    if ($image.Width -le $maxWidth) { return }
    $scale = $maxWidth / $image.Width
    $w = [int]($image.Width * $scale)
    $h = [int]($image.Height * $scale)
    $bitmap = New-Object System.Drawing.Bitmap($w, $h)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.DrawImage($image, 0, 0, $w, $h)
    } finally {
      $graphics.Dispose()
    }
    $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 86L)
    $temp = "$path.tmp"
    $bitmap.Save($temp, $codec, $encoderParams)
    $bitmap.Dispose()
  } finally {
    $image.Dispose()
  }
  Move-Item -LiteralPath "$path.tmp" -Destination $path -Force
}

foreach ($slot in $slots) {
  $q = [uri]::EscapeDataString("file:$($slot.query)")
  $url = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=$q&gsrnamespace=6&gsrlimit=15&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cextmetadata&iiurlwidth=1600&format=json&formatversion=2"

  $res = $null
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    try { $res = Invoke-RestMethod -Uri $url -Headers $headers -TimeoutSec 30; break }
    catch { Write-Output "retry $($slot.key): search ($($_.Exception.Message))"; Start-Sleep -Seconds (6 * $attempt) }
  }
  if (-not $res) { Write-Output "fail $($slot.key): search unavailable"; continue }

  $pages = @($res.query.pages)
  $chosen = $null
  foreach ($page in $pages) {
    $info = $page.imageinfo[0]
    if (-not $info) { continue }
    if ($info.mime -ne 'image/jpeg') { continue }
    if ($info.width -lt 900) { continue }
    $license = ($info.extmetadata.LicenseShortName.value -replace '<[^>]+>', '')
    if ($license -match 'fair use|non-free') { continue }
    $ratio = $info.height / $info.width
    if ($ratio -lt 0.8 -or $ratio -gt 2.1) { continue }
    $chosen = $page
    break
  }
  if (-not $chosen) { Write-Output "skip $($slot.key): no suitable image"; Start-Sleep -Seconds 3; continue }

  $info = $chosen.imageinfo[0]
  $imgUrl = if ($info.thumburl) { $info.thumburl } else { $info.url }
  $target = "public/art/$($slot.key).jpg"

  $downloaded = $false
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    try {
      Invoke-WebRequest -Uri $imgUrl -Headers $headers -OutFile $target -TimeoutSec 90
      $downloaded = $true
      break
    } catch {
      Write-Output "retry $($slot.key): download ($($_.Exception.Message))"
      Start-Sleep -Seconds (10 * $attempt)
    }
  }
  if (-not $downloaded) { continue }

  try { Resize-Jpeg -path (Resolve-Path $target) -maxWidth $targetWidth } catch { Write-Output "warn $($slot.key): resize $($_.Exception.Message)" }

  $rawTitle = $chosen.title -replace '^File:', '' -replace '\.(jpg|jpeg|png)$', ''
  $artist = ''
  if ($info.extmetadata.Artist) { $artist = ($info.extmetadata.Artist.value -replace '<[^>]+>', ' ') }
  $artist = ($artist -replace '\s+', ' ').Trim()
  if ($artist.Length -gt 110) { $artist = $artist.Substring(0, 110) }
  $licenseShort = ''
  if ($info.extmetadata.LicenseShortName) { $licenseShort = ($info.extmetadata.LicenseShortName.value -replace '<[^>]+>', '') }

  $picked[$slot.key] = [ordered]@{
    file    = "/art/$($slot.key).jpg"
    source  = ($rawTitle -replace '_', ' ')
    artist  = $artist
    license = $licenseShort
    page    = $info.descriptionurl
    width   = $info.width
    height  = $info.height
    bytes   = (Get-Item $target).Length
  }
  Write-Output ("ok   {0,-12} {1,5}KB  {2}" -f $slot.key, [math]::Round((Get-Item $target).Length / 1KB), $artist.Substring(0, [Math]::Min(44, $artist.Length)))
  Start-Sleep -Seconds 4
}

# Merge with anything already downloaded in a previous run.
$jsonPath = Join-Path (Get-Location) 'src/data/demo-art.json'
if (Test-Path $jsonPath) {
  $existing = Get-Content $jsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($prop in $existing.PSObject.Properties) {
    if (-not $picked.Contains($prop.Name)) { $picked[$prop.Name] = $prop.Value }
  }
}

$json = $picked | ConvertTo-Json -Depth 6
[IO.File]::WriteAllText($jsonPath, $json, (New-Object Text.UTF8Encoding($false)))
Write-Output "wrote $($picked.Count) images"
