param(
    [Parameter(Mandatory = $true)][string]$SpecPath,
    [Parameter(Mandatory = $true)][string]$OutputPath
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$spec = Get-Content -LiteralPath $SpecPath -Raw -Encoding UTF8 | ConvertFrom-Json
if (-not $spec.title -or -not $spec.source -or -not $spec.checkedAt) {
    throw 'title, source, checkedAt are required.'
}
if ($spec.rows.Count -lt 4 -or $spec.rows.Count -gt 6) {
    throw 'Provide 4 to 6 summary rows.'
}
foreach ($row in $spec.rows) {
    if (-not $row.label -or -not $row.primary -or -not $row.secondary) {
        throw 'Each row needs label, primary, secondary.'
    }
}

$parent = Split-Path -Parent $OutputPath
if ($parent -and -not (Test-Path -LiteralPath $parent)) {
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
}
$bitmap = [System.Drawing.Bitmap]::new(1080, 1350)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

function New-Brush([string]$hex) {
    [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($hex))
}
function Write-Line([string]$value, [int]$x, [int]$y, [int]$size, [string]$color, [bool]$bold = $false, [int]$maxWidth = 0) {
    $style = if ($bold) { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
    $font = [System.Drawing.Font]::new('Malgun Gothic', $size, $style, [System.Drawing.GraphicsUnit]::Pixel)
    if ($maxWidth -gt 0) {
        while ($font.Size -gt 18 -and $graphics.MeasureString($value, $font).Width -gt $maxWidth) {
            $font.Dispose()
            $size -= 1
            $font = [System.Drawing.Font]::new('Malgun Gothic', $size, $style, [System.Drawing.GraphicsUnit]::Pixel)
        }
        if ($graphics.MeasureString($value, $font).Width -gt $maxWidth) {
            $font.Dispose()
            throw "Text too long for image: $value"
        }
    }
    $brush = New-Brush $color
    $graphics.DrawString($value, $font, $brush, $x, $y)
    $font.Dispose()
    $brush.Dispose()
}

try {
    $background = New-Brush '#F5F7FA'
    $navy = New-Brush '#112B46'
    $teal = New-Brush '#0D827C'
    $white = New-Brush '#FFFFFF'
    $line = New-Brush '#DCE5EB'
    $graphics.FillRectangle($background, 0, 0, 1080, 1350)
    $graphics.FillRectangle($navy, 0, 0, 1080, 260)
    $graphics.FillRectangle($teal, 0, 255, 1080, 5)
    Write-Line $spec.kicker 72 50 30 '#A9E2DD' $true 930
    Write-Line $spec.title 72 103 61 '#FFFFFF' $true 930
    Write-Line $spec.subtitle 75 190 32 '#E5EEF4' $false 930

    $rowTop = 316
    $rowStep = [math]::Floor(930 / $spec.rows.Count)
    $rowHeight = $rowStep - 20
    foreach ($row in $spec.rows) {
        $graphics.FillRectangle($white, 56, $rowTop, 968, $rowHeight)
        $graphics.FillRectangle($teal, 56, $rowTop, 7, $rowHeight)
        Write-Line $row.label 82 ($rowTop + 20) 25 '#08746F' $true 150
        Write-Line $row.primary 255 ($rowTop + 14) 31 '#132F49' $true 740
        Write-Line $row.secondary 255 ($rowTop + 69) 25 '#506474' $false 740
        $rowTop += $rowStep
    }

    $graphics.FillRectangle($line, 72, 1261, 936, 1)
    Write-Line "출처: $($spec.source)" 75 1279 22 '#536A7B' $false 930
    Write-Line "확인: $($spec.checkedAt)" 75 1310 20 '#536A7B' $false 930
    $bitmap.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    Write-Output (Resolve-Path -LiteralPath $OutputPath).Path
}
finally {
    $graphics.Dispose()
    $bitmap.Dispose()
    foreach ($brush in @($background, $navy, $teal, $white, $line)) {
        if ($null -ne $brush) { $brush.Dispose() }
    }
}

