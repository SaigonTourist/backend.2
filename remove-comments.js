import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Función para eliminar comentarios de JavaScript
function removeComments(content) {
    // Eliminar comentarios de una línea //
    content = content.replace(/\/\/.*$/gm, '');
    
    // Eliminar comentarios de múltiples líneas /* */
    content = content.replace(/\/\*[\s\S]*?\*\//g, '');
    
    // Eliminar líneas vacías múltiples (dejar solo una)
    content = content.replace(/\n\s*\n\s*\n/g, '\n\n');
    
    // Eliminar espacios al final de las líneas
    content = content.replace(/[ \t]+$/gm, '');
    
    return content;
}

// Función para procesar archivos
function processFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const cleanContent = removeComments(content);
    fs.writeFileSync(filePath, cleanContent);
    console.log(`✅ Limpiado: ${filePath}`);
}

// Función para recorrer directorios
function processDirectory(dirPath, processed = new Set()) {
    // Evitar loops infinitos
    const realPath = fs.realpathSync(dirPath);
    if (processed.has(realPath)) return;
    processed.add(realPath);
    
    const items = fs.readdirSync(dirPath);
    
    items.forEach(item => {
        const fullPath = path.join(dirPath, item);
        const stat = fs.statSync(fullPath);
        
        // Ignorar node_modules y .git
        if (item === 'node_modules' || item === '.git' || item === 'dist' || item === 'build') {
            return;
        }
        
        if (stat.isDirectory()) {
            processDirectory(fullPath, processed);
        } else if (stat.isFile() && item.endsWith('.js')) {
            processFile(fullPath);
        }
    });
}

// Crear backup antes de procesar
function createBackup() {
    const backupDir = path.join(__dirname, 'backup-with-comments');
    
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir);
        console.log('📁 Creando backup en ./backup-with-comments');
        
        // Copiar solo archivos .js de src
        const srcDir = path.join(__dirname, 'src');
        copyDirectory(srcDir, path.join(backupDir, 'src'));
        console.log('✅ Backup creado\n');
    } else {
        console.log('⚠️  Backup ya existe. Continuando...\n');
    }
}

function copyDirectory(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    
    const items = fs.readdirSync(src);
    
    items.forEach(item => {
        const srcPath = path.join(src, item);
        const destPath = path.join(dest, item);
        const stat = fs.statSync(srcPath);
        
        if (stat.isDirectory()) {
            copyDirectory(srcPath, destPath);
        } else if (item.endsWith('.js')) {
            fs.copyFileSync(srcPath, destPath);
        }
    });
}

// Ejecutar
console.log('🧹 Eliminando comentarios de archivos JavaScript...\n');

// Crear backup
createBackup();

// Procesar archivos
const srcPath = path.join(__dirname, 'src');
processDirectory(srcPath);

console.log('\n✨ ¡Comentarios eliminados exitosamente!');
console.log('📁 Backup guardado en ./backup-with-comments');