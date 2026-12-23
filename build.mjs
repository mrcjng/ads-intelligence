// Baut das ganze Tool in eine einzige index.html, samt Schriften. Sie läuft ohne Server und ohne Internet.
import fs from 'node:fs';
import { build } from 'esbuild';

const font = (family, file, weight, range) =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource-variable/' + file).toString('base64')}) format('woff2')${range ? ';unicode-range:' + range : ''}}`;
const js = await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2022',
  jsx: 'automatic',
  jsxImportSource: 'preact',
  write: false,
  legalComments: 'none',
});
const css = await build({ entryPoints: ['src/styles.css'], minify: true, write: false });
const { version } = JSON.parse(fs.readFileSync('package.json'));
const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ads Intelligence</title>
<meta name="description" content="Zeigt, was das Ergebnis auf Amazon bewegt hat: die eigene Werbung, Produkt und Bestand oder etwas von außen. Läuft im Browser, lädt nichts hoch.">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 34 34'%3E%3Crect width='34' height='34' rx='5' fill='%23F4B8AB'/%3E%3Cpath d='M2 28L10 14l5 7L22 7l10 21z' fill='%23123A2F'/%3E%3C/svg%3E">
<style>${font('National Park', 'national-park/files/national-park-latin-wght-normal.woff2', '200 800')}${font('Schibsted Grotesk', 'schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2', '400 900')}${css.outputFiles[0].text}</style>
</head>
<body>
<div id="app"></div>
<noscript>Ads Intelligence braucht JavaScript. Gerechnet wird in diesem Browser.</noscript>
<!--
Ads Intelligence ${version}. Quelltext: https://github.com/mrcjng/ads-intelligence
Copyright (c) 2026 Marco Jung (relaunch.org), MIT-Lizenz.
Enthält Preact, Copyright (c) 2015-present Jason Miller, MIT-Lizenz,
und die Schriften National Park (Copyright 2024 The National Park Project Authors) und
Schibsted Grotesk (Copyright 2023 The Schibsted-Grotesk Project Authors), beide SIL Open Font License 1.1.
Die vollständigen Lizenztexte liegen im Repository unter LICENSE und lizenzen/.
-->
<script>${js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>
`;
fs.writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
