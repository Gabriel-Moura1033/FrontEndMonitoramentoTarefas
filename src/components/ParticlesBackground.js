import React, { useRef, useEffect } from 'react';

const ParticlesBackground = ({ latency }) => {
    const canvasRef = useRef(null);
    const targetColorRef = useRef({ r: 99, g: 102, b: 241 }); // Initial: Primary Blue
    const currentColorRef = useRef({ r: 99, g: 102, b: 241 });

    // Update target color based on latency
    useEffect(() => {
        let r, g, b;

        if (latency === null || latency === undefined) {
            // Idle / Default: Indigo #6366f1 (99, 102, 241)
            r = 99; g = 102; b = 241;
        } else if (latency < 100) {
            // Healthy: Green #10b981 (16, 185, 129)
            r = 16; g = 185; b = 129;
        } else if (latency < 150) {
            // Warning: Amber #f59e0b (245, 158, 11)
            r = 245; g = 158; b = 11;
        } else {
            // Critical: Red #ef4444 (239, 68, 68)
            r = 239; g = 68; b = 68;
        }

        targetColorRef.current = { r, g, b };
    }, [latency]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let particles = [];

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // Particle settings
        const particleCount = Math.min(window.innerWidth / 10, 100);
        const connectionDistance = 150;
        const moveSpeed = 0.5;

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * moveSpeed;
                this.vy = (Math.random() - 0.5) * moveSpeed;
                this.size = Math.random() * 2 + 1;
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
            }

            draw(r, g, b) {
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.5)`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const init = () => {
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle());
            }
        };

        const lerp = (start, end, factor) => {
            return start + (end - start) * factor;
        };

        const animate = () => {
            // Smoothly transition current color to target color
            const target = targetColorRef.current;
            const current = currentColorRef.current;
            const ease = 0.05; // speed of color transition

            current.r = lerp(current.r, target.r, ease);
            current.g = lerp(current.g, target.g, ease);
            current.b = lerp(current.b, target.b, ease);

            // Use the current interpolated values for this frame
            const { r, g, b } = current;
            const finalR = Math.round(r);
            const finalG = Math.round(g);
            const finalB = Math.round(b);

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(particle => {
                particle.update();
                particle.draw(finalR, finalG, finalB);
            });

            // Draw connections
            // Use same color, lighter opacity
            ctx.lineWidth = 1;

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < connectionDistance) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        const opacity = 1 - (distance / connectionDistance);
                        ctx.strokeStyle = `rgba(${finalR}, ${finalG}, ${finalB}, ${opacity * 0.2})`;
                        ctx.stroke();
                    }
                }
            }

            animationFrameId = requestAnimationFrame(animate);
        };

        init();
        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, []); // Run once on mount, color refs handle updates

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: -1,
                pointerEvents: 'none',
                transition: 'background 0.5s ease', // In case we want to animate container bg too
            }}
        />
    );
};

export default ParticlesBackground;
