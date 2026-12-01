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
  textoAoVivo = '';
  ouvindo = false;
  status = 'Parado - aperte Permitir Microfone primeiro';
  statusClasse = 'idle';
  historico: string[] = [];
  private rec: any = null;
  private textoFinal = '';
  private timer: any = null;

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

    this.ouvindo = true;
    this.status = '🔴 Ouvindo... pode falar';
    this.statusClasse = 'gravando';
    this.textoAoVivo = '';
    this.textoFinal = this.texto ? this.texto + ' ' : '';

    const iniciar = () => {
      this.rec = new SR();
      this.rec.lang = 'pt-BR';
      this.rec.continuous = true;
      this.rec.interimResults = true;

      this.rec.onresult = (e: any) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) this.textoFinal += r[0].transcript + ' ';
          else interim += r[0].transcript;
        }
        // Mostra na hora, no mesmo balão
        this.texto = (this.textoFinal + interim).trim();
        this.textoAoVivo = interim ? interim + ' ▌' : '';
      };

      this.rec.onerror = (e: any) => {
        if (e.error !== 'no-speech' && e.error !== 'aborted') {
          this.status = 'Erro: ' + e.error;
          this.statusClasse = 'bad';
        }
      };

      this.rec.onend = () => {
        // Se ainda tá ouvindo, reinicia sozinho - isso solta o texto que tava preso
        if (this.ouvindo) {
          try { iniciar(); } catch { }
        }
      };

      try { this.rec.start(); } catch { }
    };

    iniciar();

    // A cada 4 segundos força ele a soltar o texto, mesmo você falando sem parar
    this.timer = setInterval(() => {
      if (this.ouvindo && this.rec) {
        try { this.rec.stop(); } catch { }
      }
    }, 4000);
  }

  parar() {
    this.ouvindo = false;
    this.status = '⏸️ Parado - salvando última palavra...';
    this.statusClasse = 'idle';
    this.textoAoVivo = '';
    if (this.timer) { clearInterval(this.timer); this.timer = null; }

    // Espera 1 segundo pro Chrome mandar a última palavra, o "agora", antes de parar
    setTimeout(() => {
      if (this.rec) { try { this.rec.stop(); } catch { } }
      // Mantém tudo que apareceu, não descarta o "agora"
      this.textoFinal = this.texto;
      this.status = '⏸️ Parado';
    }, 3500);
  }

  async copiar() {
    if (!this.texto.trim()) { alert('Fale primeiro.'); return; }
    await navigator.clipboard.writeText(this.texto);
    alert('Copiado! Agora cola em qualquer IA.');
  }

  copiarHistorico(t: string) { navigator.clipboard.writeText(t); alert('Copiado!'); }

  limpar() {
    this.texto = '';
    this.textoFinal = '';
    this.textoAoVivo = '';
  }

  baixar() {
    const blob = new Blob([this.texto], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'falar-com-a-ia.txt';
    a.click();
  }
}
