// Copia las condiciones del soporte de hardtocrack.com en contesta.la/condiciones/soporte.
// Uso: node scripts/sync-soporte.mjs ../hardtocrack.com/soporte/condiciones/index.html
// La versión que vale es la de hardtocrack.com: esta copia lo dice arriba y enlaza a ella.
// Los datos del titular (nombre, domicilio) no se copian: se remite al aviso legal de HardToCrack.
import { readFile, writeFile } from 'node:fs/promises';

const src = process.argv[2];
if (!src) { console.error('Falta la ruta al index.html de hardtocrack.com/soporte/condiciones'); process.exit(1); }
const html = await readFile(src, 'utf8');

const pick = (re, name) => { const m = html.match(re); if (!m) throw new Error(`No encuentro ${name}`); return m[1]; };
const title = pick(/<h1>([\s\S]*?)<\/h1>/, 'el título');
const version = pick(/<p class="version">Versión ([\d.]+)/, 'la versión');
const toc = pick(/<nav class="toc"[^>]*>([\s\S]*?)<\/nav>/, 'el índice');
const body = pick(/<nav class="toc"[^>]*>[\s\S]*?<\/nav>\s*<div>([\s\S]*?)<\/div>\s*<\/div>\s*<\/main>/, 'el texto');

const HTC = 'https://hardtocrack.com';
const fix = (s) => s
  // Enlaces relativos de hardtocrack.com → absolutos
  .replace(/href="\/(?!\/)/g, `href="${HTC}/`)
  // Datos del titular: no se publican aquí
  .replace(/\{\{LEGAL_NAME\}\}/g, `el titular identificado en el <a href="${HTC}/aviso-legal">aviso legal de HardToCrack</a>`)
  .replace(/con domicilio a efectos de notificaciones en \{\{LEGAL_ADDRESS\}\} y /g, '')
  .replace(/\{\{LEGAL_(POSTAL_)?ADDRESS\}\}/g, `el domicilio indicado en el <a href="${HTC}/aviso-legal">aviso legal</a>`)
  .replace(/\{\{LEGAL_SUPPORT_EFFECTIVE_DATE\}\}/g, 'la fecha indicada en hardtocrack.com');
if (/\{\{[A-Z_]+\}\}/.test(fix(body))) throw new Error('Queda algún dato {{…}} sin sustituir');

const tocLinks = fix(toc).replace(/<strong>[\s\S]*?<\/strong>/, '').trim();

const page = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Condiciones del soporte · contesta.la</title>
  <meta name="description" content="Planes de soporte de contesta.la: Básico, Anual y Prioritario, incidencias, plazos de respuesta, seguridad del canal y desistimiento.">
  <meta name="theme-color" content="#05080d">
  <link rel="canonical" href="${HTC}/soporte/condiciones">
  <link rel="icon" type="image/png" href="/assets/favicon.png">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="stylesheet" href="/assets/legal.css">
</head>
<body>
<a class="skip-link" href="#contenido">Saltar al contenido</a>
<header class="top">
  <div class="container">
    <a class="brand" href="/" aria-label="contesta.la, inicio">
      <span class="brand-logo"><img src="/assets/contestala-logo.png" alt="" width="256" height="256"></span>
      <div><div class="brand-name">contesta<span>.la</span></div><div class="brand-sub">Soporte privado · HardToCrack</div></div>
    </a>
    <nav aria-label="Navegación"><a href="/">Inicio</a><a href="https://sesiones.contesta.la">Sesiones</a><a href="/condiciones" aria-current="page">Condiciones</a><a href="/privacidad">Privacidad</a></nav>
  </div>
</header>
<main id="contenido">
  <div class="container">
    <div class="eyebrow">Condiciones</div>
    <h1>${title}</h1>
    <p class="meta">Versión ${version}</p>
    <p class="note">Esta es una copia para que la tengas a mano en contesta.la. La versión que vale, con los datos del titular y la fecha de entrada en vigor, es la publicada en <a href="${HTC}/soporte/condiciones">hardtocrack.com/soporte/condiciones</a>. Si hubiera alguna diferencia, prevalece esa.</p>
    <nav class="toc-inline" aria-label="En esta página">${tocLinks}</nav>
${fix(body).replace(/^/gm, '    ').replace(/\s+$/,'')}
  </div>
</main>
<footer>
  <div class="container">
    <a class="by" href="${HTC}"><img src="/assets/ht-logo.png" alt="" width="22"> Un servicio de <b>HARDTOCRACK</b></a>
    <nav aria-label="Legal"><a href="/condiciones">Condiciones</a><a href="/privacidad">Privacidad</a><a href="${HTC}/aviso-legal">Aviso legal</a><a href="mailto:contact@hardtocrack.com">contact@hardtocrack.com</a></nav>
  </div>
</footer>
</body>
</html>
`;
await writeFile(new URL('../condiciones/soporte/index.html', import.meta.url), page);
console.log(`Copiadas las condiciones del soporte v${version}`);
