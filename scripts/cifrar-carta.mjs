import { pbkdf2Sync, randomBytes, createCipheriv } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PRIVATE_TEXT_PATH = path.join(ROOT, 'datos-locales', 'carta.txt');
const ENCRYPTED_MODULE_PATH = path.join(ROOT, 'js', 'carta-cifrada.js');
const ITERATIONS = 600_000;

function askForSecret(prompt) {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
        throw new Error('Ejecuta este comando desde una terminal interactiva para ocultar la contraseña.');
    }

    return new Promise((resolve, reject) => {
        let value = '';
        process.stdout.write(prompt);

        const cleanup = () => {
            process.stdin.off('data', handleInput);
            process.stdin.setRawMode(false);
            process.stdin.pause();
            process.stdout.write('\n');
        };

        const handleInput = (buffer) => {
            for (const character of buffer.toString('utf8')) {
                if (character === '\u0003') {
                    cleanup();
                    reject(new Error('Operación cancelada.'));
                    return;
                }

                if (character === '\r' || character === '\n') {
                    cleanup();
                    resolve(value);
                    return;
                }

                if (character === '\u007f' || character === '\b') {
                    value = Array.from(value).slice(0, -1).join('');
                } else if (character >= ' ') {
                    value += character;
                }
            }
        };

        process.stdin.setRawMode(true);
        process.stdin.resume();
        process.stdin.on('data', handleInput);
    });
}

async function main() {
    const message = await readFile(PRIVATE_TEXT_PATH, 'utf8');
    if (!message.trim()) throw new Error('El archivo datos-locales/carta.txt está vacío.');

    const password = await askForSecret('Elige una contraseña (mínimo 12 caracteres): ');
    if (Array.from(password).length < 12) {
        throw new Error('Usa una frase de contraseña de al menos 12 caracteres.');
    }

    const confirmation = await askForSecret('Confirma la contraseña: ');
    if (password !== confirmation) throw new Error('Las contraseñas no coinciden.');

    const salt = randomBytes(16);
    const iv = randomBytes(12);
    const key = pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([
        cipher.update(message, 'utf8'),
        cipher.final(),
        cipher.getAuthTag(),
    ]);

    key.fill(0);

    const payload = {
        salt: salt.toString('base64'),
        iv: iv.toString('base64'),
        ciphertext: encrypted.toString('base64'),
        iterations: ITERATIONS,
    };
    const moduleContent = `export const CARTA_CIFRADA = Object.freeze(${JSON.stringify(payload, null, 4)});\n`;
    await writeFile(ENCRYPTED_MODULE_PATH, moduleContent, { encoding: 'utf8', mode: 0o600 });

    console.log('Carta cifrada en js/carta-cifrada.js; la contraseña no se guardó ni se incluyó en el archivo.');
}

main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
