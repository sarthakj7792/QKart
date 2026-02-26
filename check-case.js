const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function getAllFiles(dir, filesList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, filesList);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.jsx')) {
      filesList.push(fullPath);
    }
  }
  return filesList;
}

function checkImports() {
  const files = getAllFiles(srcDir);
  let hasErrors = false;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const importRegex = /import\s+(?:.*?\s+from\s+)?['"](.*?)['"]/g;
    let match;

    while ((match = importRegex.exec(content)) !== null) {
      const importPath = match[1];
      if (importPath.startsWith('.')) {
        let absPath = path.resolve(path.dirname(file), importPath);
        
        let found = false;
        
        // Check exact match or adding typical extensions
        const extensions = ['', '.js', '.jsx', '.json', '.css', '/index.js', '/index.jsx'];
        for (const ext of extensions) {
          const testPath = absPath + ext;
          // To strictly check case on macOS, we can check the readdir
          if (fs.existsSync(testPath)) {
            // macOS existsSync is case-insensitive, we must check readdir
            const dir = path.dirname(testPath);
            const base = path.basename(testPath);
            if (fs.existsSync(dir)) {
               const actualFiles = fs.readdirSync(dir);
               if (actualFiles.includes(base)) {
                  found = true;
                  break;
               }
            }
          }
        }

        if (!found) {
          console.error(`Case mismatch or missing: ${importPath} in ${file}`);
          hasErrors = true;
        }
      }
    }
  }
  
  if (!hasErrors) {
     console.log('All imports seem casing-correct.');
  }
}

checkImports();
