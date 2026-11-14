export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function downloadCSV(filename, head, rows) {
  const line = (arr) => arr.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
  const csv = [line(head), ...rows.map(line)].join("\n")
  triggerDownload(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }), filename)
}

export function downloadJSON(filename, data) {
  triggerDownload(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), filename)
}

export function tableHtml(head, rows) {
  const th = head.map((h) => `<th>${esc(h)}</th>`).join("")
  const body = rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")
  return `<table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>`
}

export function printHtml(title, bodyHtml, company) {
  const w = window.open("", "_blank", "width=900,height=700")
  if (!w) return false
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
body{font-family:Arial,Helvetica,sans-serif;padding:24px;color:#111}
.hdr{text-align:center;margin-bottom:18px}
.hdr h1{margin:0;font-size:22px;color:#1d4ed8}
.hdr p{margin:2px 0;color:#555;font-size:12px}
h2{font-size:16px;margin:16px 0 8px}
table{width:100%;border-collapse:collapse;margin:8px 0}
th,td{border:1px solid #ddd;padding:7px 8px;font-size:12px;text-align:left}
th{background:#1d4ed8;color:#fff}
.total{text-align:right;font-weight:bold;font-size:14px;margin-top:10px}
button{margin-top:16px;padding:8px 14px}
@media print{button{display:none}}
</style></head><body>
<div class="hdr"><h1>${esc(company?.name || "")}</h1><p>${esc(company?.address || "")}</p></div>
<h2>${esc(title)}</h2>
${bodyHtml}
<button onclick="window.print()">Print</button>
</body></html>`)
  w.document.close()
  return true
}
