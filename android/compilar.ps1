# Compila y firma Trama.apk. Requiere Node, un JDK y el SDK de Android en %USERPROFILE%\android-sdk
param([string]$Sdk = "$env:USERPROFILE\android-sdk", [int]$Codigo = 1, [string]$Version = '1.0.0')
$ErrorActionPreference = 'Stop'
$bt = "$Sdk\build-tools\36.0.0"; $jar = "$Sdk\platforms\android-36\android.jar"
$salida = "$PSScriptRoot\salida"; $firma = "$PSScriptRoot\firma"
function Test-Paso($que) { if ($LASTEXITCODE -ne 0) { throw "Falló: $que" } }

if (Test-Path $salida) { Remove-Item $salida -Recurse -Force }
New-Item -ItemType Directory "$salida\gen", "$salida\clases", "$salida\dex" | Out-Null
node "$PSScriptRoot\empacar.js"; Test-Paso 'empacar'

& "$bt\aapt2.exe" compile --dir "$PSScriptRoot\res" -o "$salida\res.zip"; Test-Paso 'recursos'
& "$bt\aapt2.exe" link -o "$salida\base.apk" -I $jar --manifest "$PSScriptRoot\AndroidManifest.xml" --java "$salida\gen" --min-sdk-version 29 --target-sdk-version 36 --version-code $Codigo --version-name $Version "$salida\res.zip"; Test-Paso 'enlace'

$fuentes = Get-ChildItem "$PSScriptRoot\src", "$salida\gen" -Recurse -Filter *.java | ForEach-Object { $_.FullName }
javac --release 11 -encoding UTF-8 -Xlint:-options -nowarn -classpath $jar -d "$salida\clases" $fuentes; Test-Paso 'javac'
$clases = Get-ChildItem "$salida\clases" -Recurse -Filter *.class | ForEach-Object { $_.FullName }
& "$bt\d8.bat" --release --min-api 29 --lib $jar --output "$salida\dex" $clases; Test-Paso 'd8'

Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$z = [IO.Compression.ZipFile]::Open("$salida\base.apk", 'Update')
[IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, "$salida\dex\classes.dex", 'classes.dex') | Out-Null
# Los assets se agregan aquí: aapt2 en Windows los guarda con "\" y Android no los encuentra.
$base = "$salida\assets".Length - 'assets'.Length
foreach ($a in Get-ChildItem "$salida\assets" -Recurse -File) { [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, $a.FullName, $a.FullName.Substring($base).Replace('\', '/')) | Out-Null }
$z.Dispose()
$z = [IO.Compression.ZipFile]::OpenRead("$salida\base.apk"); $nombres = $z.Entries | ForEach-Object { $_.FullName }; $z.Dispose()
if ($nombres -match '\\') { throw 'Hay rutas con \ dentro del APK' }
foreach ($n in 'assets/www/app.html', 'assets/www/js/local.js', 'assets/www/css/app.css', 'assets/www/fuentes/onest.woff2') { if ($nombres -cnotcontains $n) { throw "Falta $n en el APK" } }
& "$bt\zipalign.exe" -f -p 4 "$salida\base.apk" "$salida\alineado.apk"; Test-Paso 'zipalign'

# La firma se crea una vez. Consérvala: sin ella no se puede actualizar la app instalada.
if (-not (Test-Path "$firma\trama.jks")) {
    New-Item -ItemType Directory -Force $firma | Out-Null
    $b = New-Object byte[] 24; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
    [IO.File]::WriteAllText("$firma\clave.txt", (($b | ForEach-Object { $_.ToString('x2') }) -join ''))
    $eap = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
    keytool -genkeypair -keystore "$firma\trama.jks" -alias trama -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Trama Demo' -storepass:file "$firma\clave.txt"
    $ErrorActionPreference = $eap; Test-Paso 'firma'
}
& "$bt\apksigner.bat" sign --ks "$firma\trama.jks" --ks-key-alias trama --ks-pass "file:$firma\clave.txt" --out "$PSScriptRoot\Trama.apk" "$salida\alineado.apk"; Test-Paso 'firmar'
& "$bt\apksigner.bat" verify --verbose --min-sdk-version 29 "$PSScriptRoot\Trama.apk"; Test-Paso 'verificar'
Remove-Item "$PSScriptRoot\Trama.apk.idsig" -ErrorAction Ignore
Get-Item "$PSScriptRoot\Trama.apk" | Select-Object FullName, Length
