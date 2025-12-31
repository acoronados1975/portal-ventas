import { Injectable } from '@angular/core';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Injectable({
    providedIn: 'root'
})
export class ExcelServiceVentas {

    constructor() { }

    public generateExcel(data: any[], fileName: string): void {
        console.log(data);
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Resumen Pagos');

        const headers = ["#", "Año", "Vendedor", "Númro de ventas", "Semana 1", "Semana 2", "Semana 3", "Semana 4", "Semana 5"];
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
                item.anio,
                item.vendedor,
                item.numeroVentas,
                parseFloat(item.semana1),
                parseFloat(item.semana2),
                parseFloat(item.semana3),
                parseFloat(item.semana4),
                parseFloat(item.semana5)
            ];
            const newRow = worksheet.addRow(row);

            for (let i = 5; i <= 9; i++) {
                const cell = newRow.getCell(i);
                cell.numFmt = '"$"#,##0.00;[Red]\-"$"#,##0.00';
                cell.alignment = { horizontal: 'right' };
            }
        });

        // Totals row
        const totalRow: (string | number)[] = ["", "", "", "Totales:"];
        let sem1 = 0, sem2 = 0, sem3 = 0, sem4 = 0, sem5 = 0;

        data.forEach(item => {
            sem1 += parseFloat(item.semana1) || 0;
            sem2 += parseFloat(item.semana2) || 0;
            sem3 += parseFloat(item.semana3) || 0;
            sem4 += parseFloat(item.semana4) || 0;
            sem5 += parseFloat(item.semana5) || 0;
        });

        totalRow.push(sem1.toString(), sem2.toString(), sem3.toString(), sem4.toString(), sem5.toString());

        const sumRow = worksheet.addRow(totalRow);

        sumRow.eachCell((cell, colNumber) => {
            cell.font = { bold: true, color: { argb: 'FFFFFF' } };
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: '428DF2' }
            };
            if (colNumber >= 5) { // semanas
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