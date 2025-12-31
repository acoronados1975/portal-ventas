import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatWidgetComponent } from './chat-widget.component';
import { ChatWindowComponent } from './chat-window.component';
import { LinebreakPipe } from '../pipes/linebreak.pipe';

@NgModule({
  declarations: [ChatWidgetComponent, ChatWindowComponent, LinebreakPipe],
  imports: [CommonModule, FormsModule],
  exports: [ChatWidgetComponent, ChatWindowComponent] // 👈 importante
})
export class ChatModule {}
