import type { ReportTexts } from '../report-model.js'

export const texts: ReportTexts = {
  title: 'Testbericht - {project}',
  runDate: 'Gestartet am {date}',
  duration: 'Dauer: {duration}',
  verdictOk: 'Alles bestanden',
  verdictKoOne: '{failed} Plan von {total} fehlgeschlagen',
  verdictKoMany: '{failed} Pläne von {total} fehlgeschlagen',
  countPassed: '{n} Ergebnis erfolgreich | {n} Ergebnisse erfolgreich',
  countFailed: '{n} Ergebnis fehlgeschlagen | {n} Ergebnisse fehlgeschlagen',
  countUnstable: '{n} Ergebnis erfolgreich, instabil | {n} Ergebnisse erfolgreich, instabil',
  countNotRun: '{n} Ergebnis nicht ausgeführt | {n} Ergebnisse nicht ausgeführt',
  contents: 'Inhalt',
  step: 'Schritt',
  passed: 'Bestanden',
  failed: 'Fehlgeschlagen',
  notRun: 'Nicht gestartet',
  unstable: 'Instabil',
  passedNOfM: '{passed} von {total} bestanden',
  passedSecondTry: 'Im zweiten Versuch bestanden',
  screenshots: 'Bildschirmfotos',
  afterStep: 'Nach Schritt {n}',
  screenshotMissing: 'Dieses Bildschirmfoto ist nicht mehr verfügbar.',
  stepsNotRecorded:
    'Die Einzelheiten der Schritte wurden für diesen Lauf nicht gespeichert. Starten Sie ihn erneut, um sie zu erhalten.',
  noSteps: 'Dieser Plan hat keine Schritte.',
  downloadedFile: 'Heruntergeladene Datei: {name}',
  page: 'Seite {page} von {pages}',
  desktop: 'Computer',
  browsers: 'Browser',
  devices: 'Geräte',
  site: 'Getestete Website',
  notApplicable: 'Dieser Plan ist nicht für die Browser und Geräte dieses Laufs vorgesehen.',
  reference: 'Referenz',
  obtained: 'Erhalten',
  differences: 'Unterschiede',
  filmed:
    'Dieser Durchlauf wurde gefilmt: Seine Videos sieht man in Allgreen, auf der Seite dieses Durchlaufs.',
  network:
    'Dieser Durchlauf hat das Netzwerk aufgezeichnet: Seine .har-Dateien werden in Allgreen heruntergeladen, auf der Seite dieses Durchlaufs.',
  failuresOnly:
    'Unten werden nur fehlgeschlagene, instabile oder nicht gestartete Pläne im Detail gezeigt.',
}
