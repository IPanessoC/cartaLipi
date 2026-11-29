const CHARACTER_DELAY = 34;
const LINE_BREAK_DELAY = 220;
const PUNCTUATION_DELAY = 170;

export function initTyping({ text, target, replayButton }) {
    let timerId;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

    function renderImmediately() {
        window.clearTimeout(timerId);
        target.textContent = text;
    }

    function typeMessage() {
        window.clearTimeout(timerId);
        target.textContent = '';

        if (motionPreference.matches) {
            target.textContent = text;
            return;
        }

        let index = 0;
        const typeNextCharacter = () => {
            if (index >= text.length) return;

            const character = text[index];
            target.textContent += character;
            index += 1;

            const pause = character === '\n'
                ? LINE_BREAK_DELAY
                : /[.,!?;:]/.test(character) ? PUNCTUATION_DELAY : CHARACTER_DELAY;
            timerId = window.setTimeout(typeNextCharacter, pause);
        };

        typeNextCharacter();
    }

    function handleMotionPreference() {
        if (motionPreference.matches) renderImmediately();
    }

    replayButton.addEventListener('click', typeMessage);
    motionPreference.addEventListener('change', handleMotionPreference);
    typeMessage();

    return () => {
        window.clearTimeout(timerId);
        replayButton.removeEventListener('click', typeMessage);
        motionPreference.removeEventListener('change', handleMotionPreference);
    };
}
