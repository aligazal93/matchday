$ErrorActionPreference = "Stop"
$mysqlAdmin = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqladmin.exe"
$mysqlServer = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe"
$projectRoot = Split-Path -Parent $PSScriptRoot
$config = Join-Path $projectRoot "mysql-lifa.ini"
$adminConfig = Join-Path $projectRoot "mysql-admin.ini"

function Test-Database {
  $previousPreference = $ErrorActionPreference
  $ErrorActionPreference = "SilentlyContinue"
  & $mysqlAdmin "--defaults-extra-file=$adminConfig" ping *> $null
  $ready = $LASTEXITCODE -eq 0
  $ErrorActionPreference = $previousPreference
  return $ready
}

if (Test-Database) { exit 0 }

Start-Process -FilePath $mysqlServer -ArgumentList "--defaults-file=`"$config`"" -WindowStyle Hidden

for ($attempt = 0; $attempt -lt 20; $attempt++) {
  Start-Sleep -Milliseconds 500
  if (Test-Database) { exit 0 }
}

throw "LiFA MySQL did not become ready."
