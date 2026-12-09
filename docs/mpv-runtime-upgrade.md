# Windows libmpv 0.42 release candidate

Kai 4.8.0 shipped before mpv 0.42. The candidate below updates only the x64 `libmpv-2.dll` in a copy of Kai's portable package. Kai's executable, profiles, webmods and configuration stay on their original release inputs.

- Baseline: [Stremio Kai 4.8.0](https://github.com/allecsc/Stremio-Kai/releases/tag/v4.8.0), with mpv `0.39.0-502-ge52f9758`.
- Candidate: [Windows x86_64 developer archive, 2026-11-07](https://github.com/shinchiro/mpv-winbuild-cmake/releases/download/20261107/mpv-dev-x86_64-20261107-git-9028187538.7z), mpv `0.42.0-3-g902818753). [mpv source revision](https://github.com/mpv-player/mpv/commit/9028187538) · [Windows build source and licenses](https://github.com/shinchiro/mpv-winbuild-cmake/tree/20261107)
- The installer and portable distribution can use the staged DLL after release qualification. The script validates the archive and DLL against pinned SHA-256 digests and retains the stock DLL for rollback.

## Prepare a test package

Extract Kai 4.8.0 into a disposable directory. Download the linked mpv developer archive, then run from the repo root in 64-bit Windows PowerShell:

```powershell
.\tools\Stage-MpvRuntime.ps1 -PackageRoot 'C:\Test\Stremio Kai' `
  -MpvArchive 'C:\Downloads\mpv-dev-x86_64-20261107-git-9028187538.7z' `
  -SevenZip 'C:\Program Files\7-Zip\7z.exe'
```

`-PackageRoot` must contain the stock 4.8.0 executable and DLL. To roll back on a closed test copy, replace `libmpv-2.dll` with `libmpv-2.dll.stock`. Omit the rollback DLL from distribution packages.

## Reproduce playback checks

Use a short local SDR video with audio and a subtitle cue around 1.5 seconds. Run against a stock copy and the staged copy:

```powershell
.\tools\Test-KaiMpvPlayback.ps1 -PackageRoot 'C:\Test\Stremio Kai' `
  -Video 'C:\Test\fixture.mkv' -ExpectSubtitle
```

The probe embeds each DLL, copies Kai's renderer configuration into a temporary directory, and exercises video and audio decoding, the stock profile, subtitle readback, exact seek and resumed playback. The default uses null output. With Kai closed, add `-D3D11` to use the Windows renderer in a hidden window. For a PQ-tagged HDR fixture, add `-NativeHdr` to check the HDR passthrough profile and PQ video readback.

## Validation on Windows x64

| Check | Stock 0.39 | Candidate 0.42 |
| --- | --- | --- |
| SDR H.264/AAC, null output | Passed | Passed |
| SDR H.264/AAC, hidden D3D11 | Passed | Passed |
| PQ HEVC Main 10/AAC, hidden D3D11 | Passed | Passed |

Each fixture delivered 640×360 video and 48 kHz audio, applied the stock Kai profile, showed the subtitle cue after seeking, and resumed playback. The candidate exports all 12 libmpv functions imported by the stock Kai executable. A wrong archive was rejected, and the rollback file matched the released DLL's SHA-256.

Release qualification still needs an attended desktop shell test, packaged installer and update, physical HDR presentation and Windows HDR transitions, SVP/VapourSynth, and wider Intel, AMD and NVIDIA coverage.
