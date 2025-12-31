import { Injectable } from '@angular/core';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Injectable({
  providedIn: 'root'
})
export class ExcelService {
  public arrElements: any[] = [];
  constructor() { }

  public generateExcel(data: any[], fileName: string): void {

    this.arrElements = [];

    data.forEach(element => {
      this.arrElements.push({
        id_venta: element?.id_venta,
        numero_cuenta: element?.numero_cuenta,
        folio: element?.folio,
        nombre_cliente: element?.nombre_cliente,
        // Keep total_venta_calculado as a number for calculations and ExcelJS formatting
        total_venta_calculado: element?.total_venta_calculado !== undefined && element.total_venta_calculado !== null
          ? parseFloat(element.total_venta_calculado)
          : 0, // Default to 0 for sum if null/undefined
        monto_que_debio_pagar_a_la_fecha: element?.monto_que_debio_pagar_a_la_fecha !== undefined && element.monto_que_debio_pagar_a_la_fecha !== null
          ? parseFloat(element.monto_que_debio_pagar_a_la_fecha)
          : 0,
        pagos_realizados_total: element?.pagos_realizados_total !== undefined && element.pagos_realizados_total !== null
          ? parseFloat(element.pagos_realizados_total)
          : 0,
        pagos_hoy: element?.pagos_hoy !== undefined && element.pagos_hoy !== null
          ? parseFloat(element.pagos_hoy)
          : 0,
        pagos_hace_1_dia: element?.pagos_hace_1_dia !== undefined && element.pagos_hace_1_dia !== null
          ? parseFloat(element.pagos_hace_1_dia)
          : 0,
        pagos_hace_2_dia: element?.pagos_hace_2_dia !== undefined && element.pagos_hace_2_dia !== null
          ? parseFloat(element.pagos_hace_2_dia)
          : 0,
        pagos_hace_3_dia: element?.pagos_hace_3_dia !== undefined && element.pagos_hace_3_dia !== null
          ? parseFloat(element.pagos_hace_3_dia)
          : 0,
        pagos_hace_4_dia: element?.pagos_hace_4_dia !== undefined && element.pagos_hace_4_dia !== null
          ? parseFloat(element.pagos_hace_4_dia)
          : 0,
        pagos_hace_5_dia: element?.pagos_hace_5_dia !== undefined && element.pagos_hace_5_dia !== null
          ? parseFloat(element.pagos_hace_5_dia)
          : 0,
        pagos_hace_6_dia: element?.pagos_hace_6_dia !== undefined && element.pagos_hace_6_dia !== null
          ? parseFloat(element.pagos_hace_6_dia)
          : 0,
        pagos_hace_7_dia: element?.pagos_hace_7_dia !== undefined && element.pagos_hace_7_dia !== null
          ? parseFloat(element.pagos_hace_7_dia)
          : 0,
        pagos_hace_8_dia: element?.pagos_hace_8_dia !== undefined && element.pagos_hace_8_dia !== null
          ? parseFloat(element.pagos_hace_8_dia)
          : 0,
        pagos_hace_9_dia: element?.pagos_hace_9_dia !== undefined && element.pagos_hace_9_dia !== null
          ? parseFloat(element.pagos_hace_9_dia)
          : 0
      });
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sheet 1');
    const headers = ["#", "Folio venta", "No. Cuenta", "Folio", "Cliente", "Total venta", "Monto que debió pagar a la fecha", "Pagos realizados", "Saldo", "Pagos hoy", "Pagos hace 1 día", "Pagos hace 2 día", "Pagos hace 3 día", "Pagos hace 4 día", "Pagos hace 5 día", "Pagos hace 6 día", "Pagos hace 7 día", "Pagos hace 8 día", "Pagos hace 9 día"];
    worksheet.addRow(headers);
    worksheet.getRow(1).height = 40;

    // Apply header styling
    const headerColumns = [
      { cell: 'A1', width: 5, color: '000000', bgColor: 'F7F7F7', align: 'center' },
      { cell: 'B1', width: 10, color: '428DF2', bgColor: 'DFEEFF', align: 'center' },
      { cell: 'C1', width: 10, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'D1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center' },
      { cell: 'E1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'F1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'G1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'H1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'I1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'J1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'K1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'L1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'M1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'N1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'O1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'P1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'Q1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'R1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
      { cell: 'S1', width: 20, color: '428DF2', bgColor: 'DFEEFF', align: 'center', wrapText: true },
    ];

    headerColumns.forEach(col => {
      const cell = worksheet.getCell(col.cell);
      cell.font = { bold: true, size: 11, color: { argb: col.color } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: col.bgColor } };
      cell.alignment = { vertical: 'middle', horizontal: col.align as any, wrapText: col.wrapText || false };
      worksheet.getColumn(col.cell.charAt(0)).width = col.width;

      // Apply number format and right alignment to header cells that represent numerical data
      // This is for the header row itself. If you want headers like "Total venta" to be right-aligned as well, you'd add:
      if (['F1', 'G1', 'H1', 'I1', 'J1', 'K1', 'L1', 'M1', 'N1', 'O1', 'P1', 'Q1', 'R1', 'S1'].includes(col.cell)) {
          cell.alignment = { vertical: 'middle', horizontal: 'right', wrapText: col.wrapText || false };
      }
    });

    // Define the range of columns that should be formatted as numbers and right-aligned.
    // Columns F onwards. In ExcelJS, columns are 1-indexed. F is the 6th column.
    const firstNumericColumnIndex = 6; // Column F (1-indexed)
    const lastNumericColumnIndex = headers.length; // Column S (1-indexed)

    // Add data rows
    this.arrElements.forEach((item, index) => {
      const rowData = [];
      const saldo = item['total_venta_calculado'] - item['pagos_realizados_total'];

      rowData.push(
        index + 1,
        item['id_venta'],
        item['numero_cuenta'],
        item['folio'],
        item['nombre_cliente'],
        item['total_venta_calculado'],
        item['monto_que_debio_pagar_a_la_fecha'],
        item['pagos_realizados_total'],
        saldo,
        item['pagos_hoy'],
        item['pagos_hace_1_dia'],
        item['pagos_hace_2_dia'],
        item['pagos_hace_3_dia'],
        item['pagos_hace_4_dia'],
        item['pagos_hace_5_dia'],
        item['pagos_hace_6_dia'],
        item['pagos_hace_7_dia'],
        item['pagos_hace_8_dia'],
        item['pagos_hace_9_dia']
      );
      const newRow = worksheet.addRow(rowData);

      // Apply number format and right alignment to numeric columns in this row
      for (let i = firstNumericColumnIndex; i <= lastNumericColumnIndex; i++) {
        const cell = newRow.getCell(i);
        if (typeof cell.value === 'number') {
          cell.numFmt = '#,##0.00'; // Format: 1,000.00
          cell.alignment = { horizontal: 'right' };
        }
      }
    });

    const sumRowData: any[] = [];
    // Las primeras 5 columnas (A-E) no son numéricas para el total
    for (let i = 0; i < 4; i++) { // Corrected from 4 to 5 if "Totales:" is in column E
      sumRowData.push('');
    }
    sumRowData.push('Totales:'); // Label for the sum row, assumed to be in Column E

    // Calculate sums for all relevant numerical columns
    const columnsToSum = [
      'total_venta_calculado',
      'monto_que_debio_pagar_a_la_fecha',
      'pagos_realizados_total',
      'pagos_hoy',
      'pagos_hace_1_dia',
      'pagos_hace_2_dia',
      'pagos_hace_3_dia',
      'pagos_hace_4_dia',
      'pagos_hace_5_dia',
      'pagos_hace_6_dia',
      'pagos_hace_7_dia',
      'pagos_hace_8_dia',
      'pagos_hace_9_dia'
    ];

    const sums: { [key: string]: number } = {};
    columnsToSum.forEach(col => sums[col] = 0);

    this.arrElements.forEach(item => {
      columnsToSum.forEach(col => {
        // Ensure values are numbers before summing, default to 0 if not
        sums[col] += (typeof item[col] === 'number' ? item[col] : parseFloat(item[col] || 0));
      });
    });

    // Add summed values to the sumRowData
    sumRowData.push(
      sums['total_venta_calculado'],
      sums['monto_que_debio_pagar_a_la_fecha'],
      sums['pagos_realizados_total']
    );

    // Calculate sum of 'Saldo' column dynamically from the sums
    const totalSaldo = sums['total_venta_calculado'] - sums['pagos_realizados_total'];
    sumRowData.push(totalSaldo);

    // Add remaining sums for payment columns
    for (let i = 3; i < columnsToSum.length; i++) { // This loop covers 'pagos_hoy' onwards in columnsToSum
      sumRowData.push(sums[columnsToSum[i]]);
    }

    const newSumRow = worksheet.addRow(sumRowData);

    // Style the sum row and apply number formatting
    newSumRow.eachCell((cell, colNumber) => {
      cell.font = { bold: true, size: 12, color: { argb: 'FFFFFF' } }; // White text
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '36454F' } }; // Dark grey background
      cell.alignment = { vertical: 'middle', horizontal: 'center' };

      // Apply number format and right alignment to numeric cells in the sum row
      // These are columns F (6) onwards in the Excel sheet
      if (colNumber >= firstNumericColumnIndex && typeof cell.value === 'number') {
        cell.numFmt = '#,##0.00';
        cell.alignment = { vertical: 'middle', horizontal: 'right' };
      }
    });

    // Save the workbook to a blob
    workbook.xlsx.writeBuffer().then((buffer) => {
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `${fileName}.xlsx`);
    });
  }
}