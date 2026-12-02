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
  private reiniciarPendente: any = null;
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
    const SR = (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SR) {
      alert('Use um navegador compatível, como o Chrome.');
      return;
    }
    if (this.ouvindo) return;

    this.ouvindo = true;
    this.status = '🔴 Ouvindo... pode falar';
    this.statusClasse = 'gravando';
    this.textoAoVivo = '';
    this.textoFinal = this.texto ? this.texto.trimEnd() + ' ' : '';

    const iniciar = () => {
      if (!this.ouvindo) return;

      const rec = new SR();
      this.rec = rec;
      rec.lang = 'pt-BR';
      rec.continuous = true;
      rec.interimResults = true;

      rec.onresult = (e: any) => {
        let interim = '';

        for (let i = e.resultIndex; i < e.results.length; i++) {
          const resultado = e.results[i];
          const trecho = resultado[0].transcript;

          if (resultado.isFinal) {
            this.textoFinal += trecho + ' ';
          } else {
            interim += trecho;
          }
        }

        this.texto = (this.textoFinal + interim).trim();
        this.textoAoVivo = interim ? interim + ' ▌' : '';
      };

      rec.onerror = (e: any) => {
        if (e.error !== 'no-speech' && e.error !== 'aborted') {
          this.status = 'Erro: ' + e.error;
          this.statusClasse = 'bad';
        }
      };

      rec.onend = () => {
        if (this.ouvindo) {
          // Dá um pequeno intervalo antes de reiniciar o reconhecimento.
          this.reiniciarPendente = setTimeout(iniciar, 250);
        } else {
          this.textoAoVivo = '';
          this.status = '⏸️ Parado';
          this.statusClasse = 'idle';
        }
      };

      try {
        rec.start();
      } catch (erro) {
        console.error('Não foi possível iniciar o reconhecimento:', erro);
      }
    };

    iniciar();
  }

  parar() {
    if (!this.ouvindo) return;

    this.ouvindo = false;
    this.status = '⏸️ Finalizando transcrição...';
    this.statusClasse = 'idle';

    if (this.reiniciarPendente) {
      clearTimeout(this.reiniciarPendente);
      this.reiniciarPendente = null;
    }

    // stop() permite que o navegador envie os resultados finais antes de encerrar.
    if (this.rec) {
      try {
        this.rec.stop();
      } catch (erro) {
        console.error('Não foi possível parar o reconhecimento:', erro);
        this.status = '⏸️ Parado';
      }
    } else {
      this.status = '⏸️ Parado';
    }
  }

  async copiar() {
    if (!this.texto.trim()) {
      alert('Fale primeiro.');
      return;
    }

    try {
      await navigator.clipboard.writeText(this.texto);
      alert('Copiado! Agora cole onde quiser.');
    } catch {
      alert('Não foi possível copiar. Verifique as permissões do navegador.');
    }
  }

  limpar() {
    this.texto = '';
    this.textoFinal = '';
    this.textoAoVivo = '';
  }

  baixar() {
    const blob = new Blob([this.texto], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'falar-com-a-ia.txt';
    a.click();

    URL.revokeObjectURL(url);
  }
 }
