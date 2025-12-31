import { Component, ElementRef, EventEmitter, Output, ViewChild, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'app/servicios/api.service';

@Component({
  selector: 'app-chat-window',
  templateUrl: 'chat-window.component.html',
  styleUrls: ['./chat-window.component.css']
})


export class ChatWindowComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  @Output() closeRequest = new EventEmitter<void>();


  messages: { from: 'user'|'ai'|'system', text: string, loading?: boolean }[] = [];
  input = '';
  typing = false;
  sending = false;

  constructor(private chatService: ApiService, private cd: ChangeDetectorRef) {}

  ngAfterViewChecked() { this.scrollToBottom(); }

  send() {
    const text = (this.input || '').trim();
    if (!text) return;

    this.messages.push({ from: 'user', text });
    this.input = '';
    this.sending = true;
    this.typing = true;

    // push temporary AI bubble (loading)
    const aiIndex = this.messages.push({ from: 'ai', text: '', loading: true }) - 1;

    // call backend (observable)
    this.chatService.sendMessage(text).subscribe(
      res => {
        // result: prefer res.answer, else build from res.result
        const answer = res?.answer ?? (res?.result ? JSON.stringify(res.result) : 'Sin respuesta');
        this.messages[aiIndex] = { from: 'ai', text: answer };
        this.typing = false;
        this.sending = false;
      },
      err => {
        this.messages[aiIndex] = { from: 'ai', text: 'Error al contactar al servidor. Intenta nuevamente.' };
        this.typing = false;
        this.sending = false;
      }
    );
  }



  close() { this.closeRequest.emit(); }

  private scrollToBottom() {
    try {
      const el = this.scrollContainer?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    } catch (e) {}
    this.cd.detectChanges();
  }
}