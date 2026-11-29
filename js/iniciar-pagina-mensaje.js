import { CARTA_CIFRADA } from './carta-cifrada.js';
import { initBackground } from './fondo-animado.js';
import { initTyping } from './escritura-terminal.js';

const canvas = document.getElementById('cyber-canvas');
const loginForm = document.getElementById('login-form');
const passwordInput = document.getElementById('access-password');
const loginStatus = document.getElementById('login-status');
const terminalOutput = document.getElementById('terminal-output');
const typedMessage = document.getElementById('typed-message');
const accessibleMessage = document.getElementById('message-accessible');
const replayButton = document.getElementById('replay-message');

if (canvas instanceof HTMLCanvasElement) initBackground(canvas);

if (
    loginForm instanceof HTMLFormElement
    && passwordInput instanceof HTMLInputElement
    && loginStatus instanceof HTMLElement
    && terminalOutput instanceof HTMLElement
    && typedMessage instanceof HTMLElement
    && accessibleMessage instanceof HTMLElement
    && replayButton instanceof HTMLButtonElement
) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        loginStatus.dataset.state = '';

        if (!CARTA_CIFRADA.salt || !CARTA_CIFRADA.iv || !CARTA_CIFRADA.ciphertext) {
            loginStatus.textContent = 'La carta todavía no está cifrada para publicarse.';
            passwordInput.value = '';
            return;
        }

        if (!window.crypto?.subtle) {
            loginStatus.textContent = 'Este navegador no permite abrir la carta de forma segura.';
            passwordInput.value = '';
            return;
        }

        const submitButton = loginForm.querySelector('button[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        loginStatus.textContent = 'Verificando contraseña…';

        try {
            const text = await decryptLetter(passwordInput.value);
            accessibleMessage.textContent = text;
            loginForm.hidden = true;
            terminalOutput.hidden = false;
            replayButton.hidden = false;
            initTyping({ text, target: typedMessage, replayButton });
        } catch (error) {
            loginStatus.dataset.state = 'error';
            loginStatus.textContent = error instanceof DOMException && error.name === 'OperationError'
                ? 'La contraseña no es correcta.'
                : 'No se pudo descifrar la carta. Verifica la configuración e inténtalo de nuevo.';
        } finally {
            passwordInput.value = '';
            if (submitButton) submitButton.disabled = false;
        }
    });
}

async function decryptLetter(password) {
    const decodeBase64 = (value) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
    const salt = decodeBase64(CARTA_CIFRADA.salt);
    const iv = decodeBase64(CARTA_CIFRADA.iv);
    const ciphertext = decodeBase64(CARTA_CIFRADA.ciphertext);
    const passwordKey = await window.crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(password),
        'PBKDF2',
        false,
        ['deriveKey'],
    );
    const key = await window.crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt,
            iterations: CARTA_CIFRADA.iterations,
            hash: 'SHA-256',
        },
        passwordKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['decrypt'],
    );
    const plaintext = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    return new TextDecoder().decode(plaintext);
}
