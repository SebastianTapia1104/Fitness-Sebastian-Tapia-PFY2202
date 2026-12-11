const fs = require('fs');

// GitHub Pages no tiene el historial del enrutador.
// Copiar index.html como 404.html hace que una recarga en /plan siga abriendo la app.
fs.copyFileSync('build/index.html', 'build/404.html');
