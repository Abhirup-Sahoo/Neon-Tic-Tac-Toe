const fs = require('fs');
let code = fs.readFileSync('src/index.css', 'utf8');

if (!code.includes('padding-top: env(safe-area-inset-top)')) {
  code = code.replace(
    'min-height: 100dvh;',
    'min-height: 100dvh;\n    padding-top: env(safe-area-inset-top);\n    padding-bottom: env(safe-area-inset-bottom);\n    padding-left: env(safe-area-inset-left);\n    padding-right: env(safe-area-inset-right);'
  );
  fs.writeFileSync('src/index.css', code);
}
