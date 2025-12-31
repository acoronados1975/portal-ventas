import { Component } from '@angular/core';

@Component({
  selector: 'app-chat-widget',
   template: `
    <button class="chat-button" (click)="toggleChat()" aria-label="Abrir chat">
      <span *ngIf="!open" class="icon">💬</span>
      <span *ngIf="open" class="icon">✕</span>
    </button>

    <div class="chat-panel" [class.open]="open" role="dialog" [attr.aria-hidden]="!open">
      <div class="chat-header">
        <div class="title">Asistente AI</div>
        <div class="subtitle">Soporte y consultas</div>
      </div>

      <div class="chat-body">
        <app-chat-window (closeRequest)="toggleChat()"></app-chat-window>
      </div>
    </div>
  `,
  styleUrls: ['chat-widget.component.css']
})
export class ChatWidgetComponent {
  open = false;
  toggleChat() {
    this.open = !this.open;
  }
}
