# Falar com a IA - Projeto COMPLETO Angular
# Pasta principal: falar-com-a-ia/

## Estrutura COMPLETA - é assim que tem que ficar:

falar-com-a-ia/
├── package.json
├── angular.json
├── tsconfig.json
├── tsconfig.app.json
├── README.md
└── src/
    ├── index.html  <-- AQUI, dentro de src/, não fora. Tem <app-root></app-root>
    ├── main.ts     <-- AQUI, dentro de src/, chama AppModule
    ├── styles.css  <-- AQUI, dentro de src/
    ├── favicon.ico
    └── app/
        ├── app.component.ts
        ├── app.component.html
        ├── app.component.css
        └── app.module.ts

## O que você fez errado antes:
Você colocou app.component direto dentro de falar-com-a-ia/, sem src/app/.
Tem que ser: falar-com-a-ia / src / app / app.component.ts
E faltava: src/index.html com <app-root>, src/main.ts, angular.json, package.json

## Como criar do zero (jeito mais fácil):
ng new falar-com-a-ia --routing=false --style=css
cd falar-com-a-ia
Depois substitui só os 4 arquivos dentro de src/app/ pelos que eu te dei.

## Como rodar:
npm install
ng serve
Abre: http://localhost:4200

## Como subir pro GitHub:
git init
git add .
git commit -m "Falar com a IA - Angular"
git branch -M main
git remote add origin https://github.com/seu-usuario/falar-com-a-ia.git
git push -u origin main
