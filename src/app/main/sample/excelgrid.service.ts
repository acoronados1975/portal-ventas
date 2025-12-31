import { Injectable } from '@angular/core';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Injectable({
  providedIn: 'root'
})
export class ExcelServiceGrid {

  constructor() { }

  public generateExcel(data: any[], fileName: string): void {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Resumen Pagos');

    const headers = ["#", "ID Venta", "Cliente", "Monto que debió realizar", "Pagos hechos", "Diferencia"];
    worksheet.addRow(headers);

    worksheet.getRow(1).height = 30;

    headers.forEach((header, index) => {
      const cell = worksheet.getRow(1).getCell(index + 1);
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '36454F' }
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      worksheet.getColumn(index + 1).width = 25;
    });

    data.forEach((item, index) => {
      const row = [
        index + 1,
        item.idventa,
        item.cliente,
        parseFloat(item.monto_que_debio_realizar),
        parseFloat(item.pagos_hechos),
        parseFloat(item.diferencia)
      ];
      const newRow = worksheet.addRow(row);

      // Right-align numeric columns (4, 5, 6)
      for (let i = 4; i <= 6; i++) {
        const cell = newRow.getCell(i);
        cell.numFmt = '#,##0.00;[Red]-#,##0.00';
        cell.alignment = { horizontal: 'right' };
      }
    });

    // Totals row
    const totalRow = ["", "", "Totales:"];
    let sumMonto = 0, sumPagos = 0, sumDiferencia = 0;
    data.forEach(item => {
      sumMonto += parseFloat(item.monto_que_debio_realizar);
      sumPagos += parseFloat(item.pagos_hechos);
      sumDiferencia += parseFloat(item.diferencia);
    });
    totalRow.push(sumMonto.toString(), sumPagos.toString(), sumDiferencia.toString());
    const sumRow = worksheet.addRow(totalRow);

    sumRow.eachCell((cell, colNumber) => {
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '428DF2' }
      };
      if (colNumber >= 4) {
        cell.numFmt = '#,##0.00;[Red]-#,##0.00';
        cell.alignment = { horizontal: 'right' };
      } else {
        cell.alignment = { horizontal: 'center' };
      }
    });

    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `${fileName}.xlsx`);
    });
  }
}
