# Lauroku · L’Advent d’en Puig

Calendari d’advent de 24 casos: **15 mitjans (7×7) i 9 difícils (9×9)**. De l’1 al 24 de desembre de 2026, cada dia s’obre un cas a mitjanit amb l’hora de Catalunya. Els dies anteriors no desapareixen i continuen disponibles després de Nadal.

[Juga a GitHub Pages](https://catxottpc.github.io/Holaaaaaaaa/lauroku/) · [Web principal](https://murdoku-nocturn.catxott.chatgpt.site/)

Versió **0.19.0-witnesses**. El mapa va primer i tots els testimonis es mostren seguits a sota, només amb retrat, nom, testimoni i botó «Situa…». Aquest botó selecciona la persona i torna al mapa. Les proves creuades i les notes queden després. Es mantenen l’arrossegament, desfer/refer, retícula i zoom.

Els set casos que eren fàcils s’han ampliat a 7×7 amb nous enigmes mitjans. Les partides antigues començades es reprenen amb el seu tauler i progrés originals; un reinici confirmat passa a la nova versió. **Conserva `legacy-cases.json`**, necessari per recuperar-les. En total hi ha 411 pistes i 24 solucions úniques auditades.

La portada conserva la redirecció a la web principal. La carpeta `lauroku/` conté el joc web complet i autònom, sense claus d’API ni servidor de comptes. Els guardats són locals de cada navegador i domini: la web principal i GitHub Pages no comparteixen automàticament les partides.

## Executar una còpia local

Serveix aquesta carpeta amb un servidor web estàtic i obre `/lauroku/`. Per exemple, des de l’arrel del repositori:

```sh
python -m http.server 8785
```

Després obre `http://localhost:8785/lauroku/`. Obrir l’HTML directament com a fitxer no permet carregar els casos.

Els fitxers HTML/CSS/JavaScript són el codi font web editable. Llicències de tipografies a `lauroku/assets/`. Es conserven les il·lustracions del projecte Lauroku; no s’hi inclouen les fotografies personals de referència.
