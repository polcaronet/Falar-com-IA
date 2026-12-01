import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  texto = '';
  ouvindo = false;
  status = 'Parado - aperte Permitir Microfone primeiro';
  statusClasse = 'idle';
  historico: string[] = [];
  private rec: any = null;
  private textoFinal = '';

  get caracteres() { return this.texto.length; }
  get palavras() { return this.texto.trim() ? this.texto.trim().split(/\s+/).length : 0; }

  async permitirMicrofone() {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      this.status = 'Microfone permitido - agora aperte Aperte e Fale';
      this.statusClasse = 'ok';
    } catch {
      this.status = 'Microfone bloqueado - clique no cadeado e permita';
      this.statusClasse = 'bad';
      alert('Microfone bloqueado. Clique no cadeado ao lado do endereço e permita.');
    }
  }

  falar() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Use o Chrome no celular ou no PC.'); return; }
    if (this.ouvindo) return;

    // Marca na hora, sem esperar o onstart - tira o atraso
    this.ouvindo = true;
    this.status = '🔴 Ouvindo... pode falar';
    this.statusClasse = 'gravando';

    this.rec = new SR();
    this.rec.lang = 'pt-BR';
    this.rec.continuous = true;
    this.rec.interimResults = true;

    this.rec.onstart = () => {
      this.ouvindo = true;
      this.status = '🔴 Ouvindo... pode falar';
      this.statusClasse = 'gravando';
    };

    // Mostra o texto na hora, mesmo antes de terminar a frase
    this.rec.onresult = (e: any) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) this.textoFinal += r[0].transcript + ' ';
        else interim += r[0].transcript;
      }
      this.texto = (this.textoFinal + interim).trim();
    };

    this.rec.onerror = (e: any) => { this.status = 'Erro: ' + e.error; this.statusClasse = 'bad'; };
    this.rec.onend = () => { if (this.ouvindo) { try { this.rec.start(); } catch { } } };
    this.textoFinal = this.texto ? this.texto + ' ' : '';
    this.rec.start();
  }

  parar() {
    this.ouvindo = false;
    this.status = '⏸️ Parado';
    this.statusClasse = 'idle';
    if (this.rec) { try { this.rec.stop(); } catch { } }
    if (this.texto.trim()) this.historico.unshift(this.texto.trim());
  }

  async copiar() {
    if (!this.texto.trim()) { alert('Fale primeiro.'); return; }
    await navigator.clipboard.writeText(this.texto);
    alert('Copiado! Agora cola em qualquer IA.');
  }

  copiarHistorico(t: string) { navigator.clipboard.writeText(t); alert('Copiado!'); }
  limpar() { this.texto = ''; this.textoFinal = ''; }
  baixar() {
    const blob = new Blob([this.texto], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'falar-com-a-ia.txt';
    a.click();
  }
}
