---
title: Copertura di Playwright
description: Quanta parte di Playwright Allgreen ti permette di usare senza codice, e come si misura.
sidebar:
  order: 5
---

L’obiettivo di Allgreen è permettere a chi non scrive codice di usare **tutto Playwright**, lo strumento di test su cui si basa. Per sapere a che punto è, tiene un elenco di tutte le funzionalità che Playwright offre a chi scrive test, e le valuta una per una.

## Come si misura

Ogni funzionalità di Playwright 1.65 (le sue pagine, gli elementi, le verifiche e le opzioni dei test) riceve una di queste quattro valutazioni:

- **Coperta**: puoi farlo in Allgreen.
- **Coperta in parte**: puoi farne una parte.
- **Non ancora**: prevista, non ancora disponibile.
- **Esclusa di proposito**: meccanismi interni per sviluppatori, o contraria alla promessa di non scrivere codice. Queste non vengono contate.

Il punteggio è (coperte + metà delle coperte in parte) ÷ (coperte + coperte in parte + non ancora). Un test automatico verifica che il riepilogo corrisponda all’elenco.

## A che punto siamo

Oggi il **68 %** di Playwright: 78 funzionalità coperte, 6 coperte in parte, 36 non ancora, 20 escluse.

| Ambito | Copertura |
| --- | --- |
| Azioni | 100 % |
| Report e debug | 100 % |
| Trovare gli elementi | 88 % |
| Esecuzione | 88 % |
| Navigazione | 80 % |
| Pagine, schede, riquadri, finestre di dialogo | 79 % |
| Verifiche | 74 % |
| Scrittura dei test | 70 % |
| Sessioni e accesso | 33 % |
| Dati di test e riutilizzo | 33 % |
| Browser e dispositivo | 17 % |
| Rete e API | 0 % |

## Cosa vuol dire per te

- **Ben coperto:** tutto quello che fai su una pagina (fare clic, scrivere, scegliere, trascinare, caricare…), trovare gli elementi, la maggior parte delle verifiche, schede, finestre di dialogo, download, riquadri, esecuzione e report.
- **In arrivo:** impostazioni del browser come lingua, fuso orario, modalità scura o dimensioni della finestra; più persone con l’accesso fatto; cambiare cosa risponde la rete; eseguire un piano per ogni riga di una tabella.
- **Escluso:** cose che hanno senso solo nel codice, come i movimenti del mouse per coordinate o i formati di report personalizzati. Per queste, [esporta i tuoi piani](/allgreen/it/guides/export-ci/) e passali a uno sviluppatore.

L’elenco completo, funzionalità per funzionalità, con quello che Allgreen offre per ognuna: [docs/playwright-coverage.md su GitHub](https://github.com/gregorybruneau/allgreen/blob/main/docs/playwright-coverage.md).
