export function initBackground(canvas) {
    const context = canvas.getContext('2d');
    if (!context) return () => {};

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animationFrame;
    let particles = [];
    let width = 0;
    let height = 0;

    function resize() {
        window.cancelAnimationFrame(animationFrame);
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);

        const count = Math.min(105, Math.floor((width * height) / 14500));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.5 + 0.45,
            speedX: (Math.random() - 0.5) * 0.22,
            speedY: (Math.random() - 0.5) * 0.22,
            tint: Math.random() > 0.55 ? '168, 85, 247' : '236, 72, 153',
        }));

        draw(!reducedMotion.matches);
    }

    function draw(animate = true) {
        context.clearRect(0, 0, width, height);
        const glow = context.createRadialGradient(width * 0.5, height * 0.48, 0, width * 0.5, height * 0.48, Math.max(width, height) * 0.72);
        glow.addColorStop(0, 'rgba(27, 16, 42, 0.28)');
        glow.addColorStop(1, 'rgba(3, 3, 5, 0)');
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);

        particles.forEach((particle, index) => {
            if (animate) {
                particle.x += particle.speedX;
                particle.y += particle.speedY;
                if (particle.x < 0 || particle.x > width) particle.speedX *= -1;
                if (particle.y < 0 || particle.y > height) particle.speedY *= -1;
            }

            context.beginPath();
            context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            context.fillStyle = `rgba(${particle.tint}, 0.58)`;
            context.fill();

            for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
                const other = particles[otherIndex];
                const dx = particle.x - other.x;
                const dy = particle.y - other.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance > 128) continue;

                context.beginPath();
                context.moveTo(particle.x, particle.y);
                context.lineTo(other.x, other.y);
                context.strokeStyle = `rgba(168, 85, 247, ${(1 - distance / 128) * 0.11})`;
                context.lineWidth = 0.7;
                context.stroke();
            }
        });

        if (animate && !reducedMotion.matches) {
            animationFrame = window.requestAnimationFrame(() => draw(true));
        }
    }

    function handleMotionPreference() {
        window.cancelAnimationFrame(animationFrame);
        draw(!reducedMotion.matches);
    }

    window.addEventListener('resize', resize);
    reducedMotion.addEventListener('change', handleMotionPreference);
    resize();

    return () => {
        window.cancelAnimationFrame(animationFrame);
        window.removeEventListener('resize', resize);
        reducedMotion.removeEventListener('change', handleMotionPreference);
    };
}
