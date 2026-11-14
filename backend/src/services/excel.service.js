const ExcelJS = require('exceljs');

class ExcelService {
  async generateExcel(title, data, columns, res) {
    const workbook  = new ExcelJS.Workbook();
    workbook.creator = 'Shayan Safwan Air International';
    const sheet     = workbook.addWorksheet(title);

    // Title row
    sheet.mergeCells(`A1:${String.fromCharCode(64 + columns.length)}1`);
    sheet.getCell('A1').value = `Shayan Safwan Air International — ${title}`;
    sheet.getCell('A1').font  = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
    sheet.getCell('A1').fill  = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } };
    sheet.getCell('A1').alignment = { horizontal: 'center' };
    sheet.getRow(1).height = 30;

    // Header row
    const headerRow = sheet.addRow(columns.map(c => c.header));
    headerRow.eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF334155' } };
      cell.border = { bottom: { style: 'thin' } };
    });
    headerRow.height = 22;

    // Data rows
    data.forEach((row, i) => {
      const dataRow = sheet.addRow(columns.map(c => row[c.key] ?? ''));
      if (i % 2 === 0) {
        dataRow.eachCell(cell => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
        });
      }
    });

    // Auto column widths
    columns.forEach((col, i) => {
      const letter = String.fromCharCode(65 + i);
      sheet.getColumn(letter).width = col.width || 20;
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${title.replace(/\s/g,'-')}-${new Date().toISOString().split('T')[0]}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  }
}

module.exports = new ExcelService();
