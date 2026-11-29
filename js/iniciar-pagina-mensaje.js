import { TEXTO_MENSAJE } from './texto-mensaje.js';
import { initBackground } from './fondo-animado.js';
import { initTyping } from './escritura-terminal.js';

const canvas = document.getElementById('cyber-canvas');
const typedMessage = document.getElementById('typed-message');
const accessibleMessage = document.getElementById('message-accessible');
const replayButton = document.getElementById('replay-message');

if (canvas instanceof HTMLCanvasElement) initBackground(canvas);

if (typedMessage && accessibleMessage && replayButton) {
    accessibleMessage.textContent = TEXTO_MENSAJE;
    initTyping({
        text: TEXTO_MENSAJE,
        target: typedMessage,
        replayButton,
    });
}
