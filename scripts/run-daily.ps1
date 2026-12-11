param(
  [string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot)
)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
$LogDirectory = Join-Path $ProjectRoot 'logs'
$LockPath = Join-Path $ProjectRoot 'data\daily-run.lock'
$LogPath = Join-Path $LogDirectory ((Get-Date -Format 'yyyy-MM-dd') + '.jsonl')
New-Item -ItemType Directory -Force -Path $LogDirectory | Out-Null
$LockStream = $null
try {
  $LockStream = [System.IO.File]::Open($LockPath, 'OpenOrCreate', 'ReadWrite', 'None')
} catch {
  @{ status = 'skipped_locked'; at = (Get-Date).ToString('o'); reason = '이전 실행이 아직 진행 중입니다.' } |
    ConvertTo-Json -Compress | Add-Content -LiteralPath $LogPath -Encoding utf8
  exit 4
}
function Write-RunLog($Status, $Message) {
  @{ status = $Status; at = (Get-Date).ToString('o'); timezone = 'Asia/Seoul'; message = $Message } |
    ConvertTo-Json -Compress | Add-Content -LiteralPath $LogPath -Encoding utf8
}
try {
  Push-Location $ProjectRoot
  $Node = (Get-Command node -ErrorAction Stop).Source
  & $Node 'scripts\save-drafts.mjs' '--check' | Out-Null
  if ($LASTEXITCODE -ne 0) { Write-RunLog 'draft_validation_failed' '초안 구조 또는 중복 검증에 실패했습니다.'; exit 2 }
  $InboxCount = @(Get-ChildItem -LiteralPath (Join-Path $ProjectRoot 'drafts\inbox') -Filter '*.json' -File).Count
  if ($InboxCount -eq 0) { Write-RunLog 'no_drafts' '검증된 신규 초안이 없습니다. 성공 처리하지 않았습니다.'; exit 2 }
  & $Node 'scripts\tistory-save.mjs' '--save'
  if ($LASTEXITCODE -ne 0) { Write-RunLog 'save_failed' '티스토리 임시저장 또는 재접속 확인에 실패했습니다.'; exit $LASTEXITCODE }
  Write-RunLog 'saved' '각 글이 티스토리 임시저장 목록에서 확인되었습니다.'
} catch {
  Write-RunLog 'error' $_.Exception.Message
  exit 1
} finally {
  Pop-Location -ErrorAction SilentlyContinue
  if ($LockStream) { $LockStream.Dispose() }
}

