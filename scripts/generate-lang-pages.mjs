import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

const langs = [
  {
    code: 'pt',
    htmlLang: 'pt-BR',
    title: 'Mapa da Presença Scalabriniana no Mundo | 140 Anos',
  },
  {
    code: 'es',
    htmlLang: 'es-419',
    title: 'Mapa de la Presencia Scalabriniana en el Mundo | 140 Años',
  },
  {
    code: 'en',
    htmlLang: 'en-US',
    title: 'World Map of Scalabrinian Presence | 140 Years',
  },
  {
    code: 'it',
    htmlLang: 'it-IT',
    title: 'Mappa della Presenza Scalabriniana nel Mondo | 140 Anni',
  },
];

for (const lang of langs) {
  const dir = path.join(distDir, lang.code);
  fs.mkdirSync(dir, { recursive: true });
  const localizedHtml = template
    .replace('<html lang="pt-BR">', `<html lang="${lang.htmlLang}">`)
    .replace(
      /<title>.*?<\/title>/,
      `<title>${lang.title}</title>`
    );
  fs.writeFileSync(path.join(dir, 'index.html'), localizedHtml, 'utf-8');
}

console.log('Generated localized entry points: /pt, /es, /en, /it');
