# Lauroku · L’Advent d’en Puig

Calendari d’advent de 24 casos, de l’1 al 24 de desembre de 2026. Cada cas s’obre a mitjanit amb l’hora de Catalunya i continua disponible després del seu dia, també després de Nadal.

[Juga a GitHub Pages](https://catxottpc.github.io/Holaaaaaaaa/lauroku/) · [Web principal](https://murdoku-nocturn.catxott.chatgpt.site/)

La portada d’aquest repositori conserva la redirecció a la web principal que ja hi havia. La carpeta `lauroku/` conté el joc complet i autònom: HTML, CSS, JavaScript, 24 casos i tots els recursos gràfics. No necessita servidor de comptes ni cap clau d’API.

Versió: **0.18.0-advent**. Els dotze casos originals es conserven i s’hi afegeixen dotze enigmes nous. Les 366 pistes s’han auditat i cadascun dels 24 casos té una solució única. Es mantenen les tres validacions, Amsterdam i els premis.

El progrés es desa en aquest navegador, si no s’ha desactivat expressament. Els guardats són propis de cada domini: la web principal i GitHub Pages no comparteixen automàticament les partides. Per continuar una partida antiga de la web principal, utilitza el seu enllaç.

## Executar una còpia local

Serveix aquesta carpeta amb un servidor web estàtic i obre `/lauroku/`. Per exemple, des de l’arrel del repositori:

```sh
python -m http.server 8785
```

Després obre `http://localhost:8785/lauroku/`. Obrir l’HTML directament com a fitxer no permet carregar els casos.

Els fitxers del joc són el codi font web i es poden editar directament. Les llicències de les tipografies són a `lauroku/assets/`. L’escenografia i els personatges conserven els recursos il·lustrats de Lauroku; les fotografies personals de referència no formen part d’aquesta còpia.
