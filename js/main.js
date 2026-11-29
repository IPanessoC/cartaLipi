import { MESSAGE } from './content.js';
import { initBackground } from './background.js';
import { initTyping } from './typing.js';

const canvas = document.getElementById('cyber-canvas');
const typedMessage = document.getElementById('typed-message');
const accessibleMessage = document.getElementById('message-accessible');
const replayButton = document.getElementById('replay-message');

if (canvas instanceof HTMLCanvasElement) initBackground(canvas);

if (typedMessage && accessibleMessage && replayButton) {
    accessibleMessage.textContent = MESSAGE;
    initTyping({
        text: MESSAGE,
        target: typedMessage,
        replayButton,
    });
}
