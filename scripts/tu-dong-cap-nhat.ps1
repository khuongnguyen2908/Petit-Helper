# Tự cập nhật Petit Helper trên máy người dùng (Task Scheduler gọi; chạy tay cũng được).
# Vì sao chạy ở máy: Cloudflare của petitplanet.wiki chặn máy GitHub (403 "Just a moment…") từ 05/12/2026.
# Chạy trong BẢN SAO RIÊNG của repo (D:\Game\Claude Project\Web\Petit Helper - tu dong), không phải thư mục đang làm việc.
#   -Viec du-lieu : lấy dữ liệu wiki (scripts/lay-du-lieu.mjs) — lịch mỗi ngày 6:00
#   -Viec code    : lấy code game (scripts/lay-code.mjs) — lịch mỗi giờ
# Có đổi thì commit public/data + push → GitHub Actions (cap-nhat.yml) build và đăng web.
# Nhật ký: tu-dong.log ở gốc bản sao (không commit); toàn bộ chữ lần chạy gần nhất: tu-dong-<việc>-lan-cuoi.txt.
param([ValidateSet('du-lieu', 'code')][string]$Viec = 'du-lieu')

$ErrorActionPreference = 'Continue' # lệnh git / node ghi stderr bình thường; tự kiểm $LASTEXITCODE
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$OutputEncoding = [Text.Encoding]::UTF8
$Goc = Split-Path -Parent $PSScriptRoot
Set-Location $Goc
$Log = Join-Path $Goc 'tu-dong.log'

function Ghi([string]$s) {
  Add-Content -Path $Log -Encoding UTF8 -Value ('{0:yyyy-MM-dd HH:mm} [{1}] {2}' -f (Get-Date), $Viec, $s)
}
# Chạy lệnh ngoài, trả về chữ in ra (gộp stderr); $LASTEXITCODE giữ mã thoát
function Lenh([string]$exe, [string[]]$thamSo) {
  $ra = & $exe @thamSo 2>&1 | ForEach-Object { "$_" }
  return ($ra -join "`n")
}

# Hai lịch không chạy chồng nhau (vd mở máy lúc lịch dữ liệu và lịch code cùng chạy bù)
$khoa = New-Object System.Threading.Mutex($false, 'PetitHelperTuDongCapNhat')
try { $duoc = $khoa.WaitOne([TimeSpan]::FromMinutes(20)) } catch [System.Threading.AbandonedMutexException] { $duoc = $true } # lần trước bị tắt ngang
if (-not $duoc) { Ghi 'Lần chạy khác chưa xong sau 20 phút — bỏ lượt này.'; exit 1 }
try {
  # 1. Bản sao phải sạch (chỉ dùng cho chạy tự động)
  $ban = Lenh 'git' @('status', '--porcelain')
  if ($ban.Trim()) { Ghi "Bản sao có thay đổi chưa commit — dừng, không làm gì. Kiểm tra thư mục $Goc"; exit 1 }

  # 2. Lấy bản mới nhất trên GitHub
  $ra = Lenh 'git' @('pull', '--rebase', '--quiet')
  if ($LASTEXITCODE -ne 0) { Ghi "git pull lỗi: $ra"; exit 1 }

  # 3. Lấy dữ liệu từ wiki
  $script = if ($Viec -eq 'du-lieu') { 'scripts/lay-du-lieu.mjs' } else { 'scripts/lay-code.mjs' }
  $ra = Lenh 'node' @($script)
  $maNode = $LASTEXITCODE
  Set-Content -Path (Join-Path $Goc "tu-dong-$Viec-lan-cuoi.txt") -Encoding UTF8 -Value $ra
  if ($maNode -ne 0) {
    Ghi "node $script lỗi (mã $maNode) — bỏ dữ liệu dở, xem tu-dong-$Viec-lan-cuoi.txt"
    Lenh 'git' @('checkout', '--', 'public/data') | Out-Null
    Lenh 'git' @('clean', '-fdq', 'public/data') | Out-Null
    exit 1
  }
  # Dòng tóm tắt + cảnh báo vào nhật ký
  $tomTat = $ra -split "`n" | Where-Object { $_ -match '^(Có thay đổi|Không có gì thay đổi|Code game|Đã ghi|- |::warning)' }
  foreach ($d in $tomTat) { Ghi ($d.Trim() -replace '^::warning::', 'Cảnh báo: ') }

  # 4. Món ăn mới chưa có tên Việt (chỉ báo, ghép tên tay)
  if ($Viec -eq 'du-lieu') {
    $moi = Lenh 'node' @('scripts/mon-chua-ten-viet.mjs')
    if ($moi.Trim()) { Ghi ('Món ăn mới chưa có tên Việt: ' + (($moi.Trim() -split "`n") -join ', ')) }
  }

  # 5. Commit + push nếu có đổi
  Lenh 'git' @('add', 'public/data') | Out-Null
  & git diff --cached --quiet
  if ($LASTEXITCODE -eq 0) {
    Ghi 'Không đổi gì, không commit.'
  } else {
    $loi = if ($Viec -eq 'du-lieu') { 'Cập nhật dữ liệu từ petitplanet.wiki ({0:yyyy-MM-dd}, máy)' -f (Get-Date) } else { 'Cập nhật code game ({0:yyyy-MM-dd HH:mm}, máy)' -f (Get-Date) }
    $ra = Lenh 'git' @('commit', '--quiet', '-m', $loi)
    if ($LASTEXITCODE -ne 0) { Ghi "git commit lỗi: $ra"; exit 1 }
  }
  # Có commit chưa đẩy (lần này, hoặc lần trước push lỗi) thì push
  $truoc = (Lenh 'git' @('rev-list', '--count', '@{u}..HEAD')).Trim()
  if ($truoc -eq '0') { exit 0 }
  $ra = Lenh 'git' @('push', '--quiet')
  if ($LASTEXITCODE -ne 0) {
    # Ai đó vừa push trước: kéo về rồi đẩy lại một lần
    Lenh 'git' @('pull', '--rebase', '--quiet') | Out-Null
    $ra = Lenh 'git' @('push', '--quiet')
    if ($LASTEXITCODE -ne 0) { Ghi "git push lỗi (commit vẫn nằm ở bản sao, lần sau đẩy tiếp): $ra"; exit 1 }
  }
  Ghi ('Đã commit và push: ' + (Lenh 'git' @('log', '-1', '--format=%h %s')))
}
catch { Ghi "Lỗi: $($_.Exception.Message)"; exit 1 }
finally { $khoa.ReleaseMutex(); $khoa.Dispose() }
