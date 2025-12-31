
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'linebreak' })
export class LinebreakPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    const escaped = value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    return escaped.replace(/\n/g,'<br/>');
  }
}
