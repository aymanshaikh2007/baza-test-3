const fs = require('fs');
const html = fs.readFileSync('dist/index.html', 'utf8').replace(/(["'`(])(?:\.\/|\/)?images\//g, '$1public/images/');
fs.writeFileSync('OPEN-SITE.html', html);
