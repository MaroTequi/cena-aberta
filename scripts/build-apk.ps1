[CmdletBinding()]
param([string]$AndroidDirectory = (Join-Path $PSScriptRoot '../apps/mobile/android'))
$ErrorActionPreference = 'Stop'
$android = (Resolve-Path $AndroidDirectory).Path
$output = Join-Path $PSScriptRoot '../releases/android'
Push-Location $android
try {
    if (!$env:EXPO_PUBLIC_API_URL) {
        $env:EXPO_PUBLIC_API_URL = 'https://cena-aberta-alpha.tail79e9bd.ts.net'
    }
    if ($env:EXPO_PUBLIC_API_URL -notmatch '^https://[^/\s]+/?$') {
        throw 'EXPO_PUBLIC_API_URL precisa ser uma origem HTTPS válida.'
    }
    & .\gradlew.bat :app:assembleRelease
    if ($LASTEXITCODE -ne 0) { throw "Gradle falhou ($LASTEXITCODE)." }
    $release = Join-Path $android 'app/build/outputs/apk/release'
    $metadata = Get-Content (Join-Path $release 'output-metadata.json') -Raw | ConvertFrom-Json
    if ($metadata.applicationId -ne 'br.com.cenaaberta.mobile' -or $metadata.elements.Count -ne 1) {
        throw 'Era esperado um APK universal do Cena Aberta.'
    }
    $item = $metadata.elements[0]
    $source = Join-Path $release $item.outputFile
    $signer = Get-ChildItem (Join-Path $env:ANDROID_HOME 'build-tools/*/apksigner.bat') |
        Sort-Object { [version]$_.Directory.Name } -Descending | Select-Object -First 1
    if (!$signer) { throw 'Configure ANDROID_HOME com as ferramentas de assinatura.' }
    $keys = Join-Path $env:LOCALAPPDATA 'CenaAberta/assinatura-alpha'
    $secure = (Get-Content (Join-Path $keys 'alpha.dpapi') -Raw).Trim() | ConvertTo-SecureString
    $signed = Join-Path ([IO.Path]::GetTempPath()) ("cena-" + [guid]::NewGuid() + ".apk")
    try {
        $env:CENA_APK_SIGN_PASS = [Net.NetworkCredential]::new('', $secure).Password
        & $signer.FullName sign --ks (Join-Path $keys 'alpha.p12') --ks-type PKCS12 --ks-pass env:CENA_APK_SIGN_PASS --v4-signing-enabled false --out $signed $source
        if ($LASTEXITCODE) { throw 'Falha na assinatura da alpha.' }
    } finally {
        Remove-Item Env:CENA_APK_SIGN_PASS -ErrorAction SilentlyContinue
        $secure.Dispose()
    }
    $cert = & $signer.FullName verify --print-certs $signed
    if ($LASTEXITCODE -or !($cert -match 'certificate SHA-256 digest: 5f8671af6b7f7d8200da7b0d1a76e2c69bf276401365a1497f4360fafb037f98$')) {
        throw 'Certificado incompatível com os APKs da alpha.'
    }
    $source = $signed
    $sha = (Get-FileHash -Algorithm SHA256 -LiteralPath $source).Hash.ToLowerInvariant()
    $stamp = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmssfffZ')
    $name = "Cena-Aberta-$($item.versionName)-$($item.versionCode)-$stamp"
    [void][IO.Directory]::CreateDirectory($output)
    $target = Join-Path $output "$name.apk"
    [IO.File]::Copy($source, $target, $false)
    [ordered]@{
        file = "$name.apk"
        version = $item.versionName
        versionCode = $item.versionCode
        sha256 = $sha
    } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $output "$name.json") -Encoding utf8
    Write-Output (Resolve-Path $target).Path
} finally {
    if ($signed -and (Test-Path -LiteralPath $signed)) { Remove-Item -LiteralPath $signed }
    Pop-Location
}
