param(
    [Parameter(Mandatory)][string]$PackageRoot,
    [Parameter(Mandatory)][string]$MpvArchive,
    [Parameter(Mandatory)][string]$SevenZip
)

$ErrorActionPreference = 'Stop'
$stockHash = '0823b0bad6db5a7b23485fae697aa64df07d48ea5e1f6c043e31628ca64d0f61'
$archiveHash = 'df7c433a2d481fdaf6163b201f26abbb0eff0c215c51368397088c6d8f7a001b'
$candidateHash = 'c91949577ae9cc2d500208da51f2c4a24cfa7a02d0ce6e130bf67ec738b450bb'

function Assert-Hash([string]$Path, [string]$Expected) {
    if ((Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash -ne $Expected) {
        throw "Unexpected SHA-256 for $Path"
    }
}

$root = (Resolve-Path -LiteralPath $PackageRoot).ProviderPath
$hostExe = Join-Path $root 'stremio.exe'
if (Get-Process -Name stremio -ErrorAction SilentlyContinue | Where-Object Path -eq $hostExe) {
    throw 'Close the player in this package before staging libmpv.'
}
$archive = (Resolve-Path -LiteralPath $MpvArchive).ProviderPath
$extractor = (Resolve-Path -LiteralPath $SevenZip).ProviderPath
Assert-Hash $hostExe 'a508356dc43baf5e9c05905023b903e300a6a1b8fc66f93c72fd1ee63aab3047'
$runtime = Join-Path $root 'libmpv-2.dll'
Assert-Hash $runtime $stockHash
Assert-Hash $archive $archiveHash

$backup = Join-Path $root 'libmpv-2.dll.stock'
if (Test-Path -LiteralPath $backup) { throw "Rollback file already exists: $backup" }
$scratch = Join-Path ([IO.Path]::GetTempPath()) ('kai-mpv-' + [Guid]::NewGuid().ToString('N'))
$pending = Join-Path $root ('.libmpv-' + [Guid]::NewGuid().ToString('N') + '.tmp')
[void][IO.Directory]::CreateDirectory($scratch)
try {
    & $extractor 'e' $archive "-o$scratch" 'libmpv-2.dll' '-y' '-bso0' '-bsp0'
    if ($LASTEXITCODE -ne 0) { throw "7-Zip could not extract libmpv (exit $LASTEXITCODE)." }
    $candidate = Join-Path $scratch 'libmpv-2.dll'
    Assert-Hash $candidate $candidateHash
    [IO.File]::Copy($candidate, $pending)
    Assert-Hash $pending $candidateHash
    Assert-Hash $runtime $stockHash
    [IO.File]::Replace($pending, $runtime, $backup)
    Assert-Hash $runtime $candidateHash
    Assert-Hash $backup $stockHash
    [pscustomobject]@{ version = '0.42.0-3-g902818753'; sha256 = $candidateHash; rollback = $backup }
} finally {
    if ([IO.File]::Exists($pending)) { [IO.File]::Delete($pending) }
    [IO.Directory]::Delete($scratch, $true)
}
