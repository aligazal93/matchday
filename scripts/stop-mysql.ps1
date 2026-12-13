$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$adminConfig = Join-Path $projectRoot "mysql-admin.ini"
$mysqlAdmin = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqladmin.exe"
& $mysqlAdmin "--defaults-extra-file=$adminConfig" shutdown
