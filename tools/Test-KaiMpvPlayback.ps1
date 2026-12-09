param(
    [Parameter(Mandatory)][string]$PackageRoot,
    [Parameter(Mandatory)][string]$Video,
    [switch]$ExpectSubtitle,
    [switch]$NativeHdr,
    [switch]$D3D11
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $PackageRoot).ProviderPath
$videoPath = (Resolve-Path -LiteralPath $Video).ProviderPath
$dll = Join-Path $root 'libmpv-2.dll'
$source = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'KaiMpvProbe.cs') -Raw
Add-Type -TypeDefinition $source.Replace('DLL', $dll.Replace('"', '""'))

$scratch = Join-Path ([IO.Path]::GetTempPath()) ('kai-playback-' + [Guid]::NewGuid().ToString('N'))
$context = [IntPtr]::Zero
$form = $null
$previousDirectory = [Environment]::CurrentDirectory
[void][IO.Directory]::CreateDirectory($scratch)

function Read-Player([string]$Property) {
    [KaiMpvProbe]::Property($context, $Property)
}

function Invoke-Player([string[]]$Arguments) {
    $command = ($Arguments | ForEach-Object { '"' + $_.Replace('\', '/').Replace('"', '\"') + '"' }) -join ' '
    if ([KaiMpvProbe]::Command($context, $command) -lt 0) { throw "mpv rejected $($Arguments[0])" }
}

function Wait-Player([scriptblock]$Condition, [string]$Description) {
    $deadline = [DateTime]::UtcNow.AddSeconds(12)
    do {
        if ($form) { [Windows.Forms.Application]::DoEvents() }
        if (& $Condition) { return }
        Start-Sleep -Milliseconds 40
    } while ([DateTime]::UtcNow -lt $deadline)
    throw "mpv did not finish: $Description"
}

try {
    $sourceConfig = Join-Path $root 'portable_config'
    $testConfig = Join-Path $scratch 'portable_config'
    [void][IO.Directory]::CreateDirectory($testConfig)
    foreach ($name in @('mpv.conf','input.conf','scripts','script-opts','shaders','fonts','mpv','svp_anime.vpy','svp_cinema.vpy')) {
        $item = Join-Path $sourceConfig $name
        if (Test-Path -LiteralPath $item) { Copy-Item -LiteralPath $item -Destination $testConfig -Recurse }
    }
    [Environment]::CurrentDirectory = $scratch
    $log = Join-Path $scratch 'mpv-test.log'
    $config = Join-Path $scratch 'portable_config/mpv.conf'
    $original = [IO.File]::ReadAllText($config)
    $videoOutput = if ($D3D11) { 'gpu-next' } else { 'null' }
    # libmpv can apply config-file values after the pre-initialization options.
    $fixture = [regex]::Replace($original, '(?m)^(log-file|vo|ao|force-window)=.*\r?\n', '')
    $fixture = "log-file=`"$log`"`nvo=$videoOutput`nao=null`nforce-window=no`n" + $fixture
    [IO.File]::WriteAllText($config, $fixture, [Text.UTF8Encoding]::new($false))
    $options = [ordered]@{
        config = 'yes'; 'config-dir' = (Join-Path $scratch 'portable_config')
        'log-file' = $log; vo = 'null'; ao = 'null'; hwdec = 'no'
        pause = 'yes'; terminal = 'no'; idle = 'yes'; 'keep-open' = 'yes'
    }
    if ($D3D11) {
        if (Get-Process -Name stremio,stremio-runtime -ErrorAction SilentlyContinue) {
            throw 'Close the desktop player before the hidden renderer test.'
        }
        Add-Type -AssemblyName System.Windows.Forms
        $form = New-Object Windows.Forms.Form
        $form.ShowInTaskbar = $false
        $form.StartPosition = 'Manual'
        $display = [Windows.Forms.Screen]::PrimaryScreen.Bounds
        $form.Location = New-Object Drawing.Point(($display.Left+32),($display.Top+32))
        $form.ClientSize = New-Object Drawing.Size(640,360)
        $options.vo = 'gpu-next'
        $options['gpu-api'] = 'd3d11'
        $options['gpu-context'] = 'd3d11'
        $options['wid'] = $form.Handle.ToInt64().ToString()
    }
    $context = [KaiMpvProbe]::mpv_create()
    if ($context -eq [IntPtr]::Zero) { throw 'mpv_create failed.' }
    foreach ($option in $options.GetEnumerator()) {
        if ([KaiMpvProbe]::Option($context, $option.Key, [string]$option.Value) -lt 0) {
            throw "mpv rejected option $($option.Key)"
        }
    }
    if ([KaiMpvProbe]::mpv_initialize($context) -lt 0) { throw 'mpv_initialize failed.' }

    Invoke-Player @('loadfile', $videoPath)
    Wait-Player { (Read-Player 'video-out-params/w') -and (Read-Player 'audio-params/samplerate') } 'video and audio decoding'
    if ((Read-Player 'current-vo') -ne $videoOutput) { throw 'Unexpected video output.' }
    $metadata = [ordered]@{
        is_anime = $false; content_type = 'movie'; hdr_passthrough = [bool]$NativeHdr
        color_profile = 'original'; osd_profile_messages = $false; svp_enabled = $false
    } | ConvertTo-Json -Compress
    Invoke-Player @('script-message-to','profile_manager','anime-metadata', $metadata)
    Wait-Player { (Test-Path -LiteralPath $log) -and
        (Select-String -LiteralPath $log -SimpleMatch 'Profile applied successfully.' -Quiet) } 'stock Kai profile'
    if ($NativeHdr -and ((Read-Player 'video-out-params/gamma') -ne 'pq' -or
        !(Select-String -LiteralPath $log -SimpleMatch 'Applying HDR passthrough layer' -Quiet))) {
        throw 'The fixture did not exercise Kai’s native PQ profile.'
    }
    Invoke-Player @('seek', '1.5', 'absolute+exact')
    Wait-Player { $position = [double](Read-Player 'time-pos'); $position -ge 1.49 -and $position -lt 1.65 } 'exact seek while paused'
    if ((Read-Player 'pause') -ne 'yes') { throw 'Seek changed the pause state.' }
    if ($ExpectSubtitle) {
        Wait-Player { Read-Player 'sub-text' } 'subtitle cue after seek'
    }
    Invoke-Player @('set', 'pause', 'no')
    Wait-Player { [double](Read-Player 'time-pos') -ge 2.2 } 'continued playback after seek'
    if ($D3D11 -and (Read-Player 'current-gpu-context') -ne 'd3d11') { throw 'Unexpected GPU context.' }
    [pscustomobject]@{
        mpv = Read-Player 'mpv-version'
        renderer = Read-Player 'current-vo'
        gpuContext = Read-Player 'current-gpu-context'
        videoTransfer = Read-Player 'video-out-params/gamma'
        width = [int](Read-Player 'video-out-params/w')
        height = [int](Read-Player 'video-out-params/h')
        audioSampleRate = [int](Read-Player 'audio-params/samplerate')
        profile = 'applied'
        seekAndResume = 'passed'
        subtitle = $(if ($ExpectSubtitle) { 'observed after seek' } else { 'outside requested checks' })
    } | ConvertTo-Json -Compress
} finally {
    if ($context -ne [IntPtr]::Zero) { [KaiMpvProbe]::mpv_terminate_destroy($context) }
    if ($form) { $form.Dispose() }
    [Environment]::CurrentDirectory = $previousDirectory
    Remove-Item -LiteralPath $scratch -Recurse -Force
}
