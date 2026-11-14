export const fmt  = n  => '৳' + Number(n||0).toLocaleString();
export const fmtD = d  => d ? new Date(d).toLocaleDateString('en-GB') : '—';
export const today= () => new Date().toISOString().split('T')[0];

export const exportCSV = (data, filename) => {
  if (!data.length) return;
  const keys = Object.keys(data[0]);
  const csv  = [keys.join(','), ...data.map(r => keys.map(k => `"${r[k]??''}"`).join(','))].join('\n');
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = filename;
  a.click();
};

export const printHTML = (html, title = 'Print') => {
  const w = window.open('','_blank','width=900,height=700');
  w.document.write(`<!DOCTYPE html><html><head><title>${title}</title>
  <style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse}
  th,td{border:1px solid #ddd;padding:8px;font-size:12px}th{background:#1e40af;color:white}
  .hdr{text-align:center;margin-bottom:20px}@media print{button{display:none}}</style></head>
  <body>${html}<br><button onclick="window.print()">Print</button></body></html>`);
  w.document.close();
};
