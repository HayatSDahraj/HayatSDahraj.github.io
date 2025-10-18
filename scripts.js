// ====================================
// Global State & Configuration
// ====================================
const config = {
    cursorEnabled: window.innerWidth > 768,
    particleCount: 50,
    animationDuration: 1000,
    scrollThreshold: 100
};

let scene, camera, renderer, particles = [];
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

// ====================================
// Scroll Progress Indicator
// ====================================
class ScrollProgress {
    constructor() {
        this.progressBar = document.getElementById('scrollProgress');
        if (!this.progressBar) return;
        this.init();
    }

    init() {
        window.addEventListener('scroll', () => {
            const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrolled = (window.scrollY / windowHeight) * 100;
            this.progressBar.style.width = `${scrolled}%`;
        });
    }
}

// ====================================
// Custom Cursor
// ====================================
class CustomCursor {
    constructor() {
        this.dot = document.querySelector('[data-cursor-dot]');
        this.outline = document.querySelector('[data-cursor-outline]');
        this.boundX = 0;
        this.boundY = 0;
        
        if (!config.cursorEnabled || !this.dot || !this.outline) return;
        
        this.init();
    }
    
    init() {
        document.body.classList.add('cursor-active');
        
        document.addEventListener('mousemove', (e) => {
            this.boundX = e.clientX;
            this.boundY = e.clientY;
            
            this.dot.style.left = `${e.clientX}px`;
            this.dot.style.top = `${e.clientY}px`;
            
            mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
        });
        
        // Magnetic effect on interactive elements
        document.querySelectorAll('a, button, input, textarea, select, .service-card, .project-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                this.outline.classList.add('expand');
            });
            
            el.addEventListener('mouseleave', () => {
                this.outline.classList.remove('expand');
            });
        });
        
        this.animate();
    }
    
    animate() {
        const ease = 0.15;
        const currentX = parseFloat(this.outline.style.left) || 0;
        const currentY = parseFloat(this.outline.style.top) || 0;
        
        const newX = currentX + (this.boundX - currentX) * ease;
        const newY = currentY + (this.boundY - currentY) * ease;
        
        this.outline.style.left = `${newX}px`;
        this.outline.style.top = `${newY}px`;
        
        requestAnimationFrame(() => this.animate());
    }
}

// ====================================
// Loading Screen
// ====================================
class LoadingScreen {
    constructor() {
        this.loadingScreen = document.getElementById('loadingScreen');
        this.progress = document.getElementById('loadingProgress');
        this.currentProgress = 0;
        this.targetProgress = 100;
        
        this.init();
    }
    
    init() {
        this.simulateLoading();
    }
    
    simulateLoading() {
        const interval = setInterval(() => {
            this.currentProgress += Math.random() * 15;
            
            if (this.currentProgress >= 100) {
                this.currentProgress = 100;
                clearInterval(interval);
                setTimeout(() => this.hide(), 500);
            }
            
            this.progress.style.width = `${this.currentProgress}%`;
        }, 200);
    }
    
    hide() {
        this.loadingScreen.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// ====================================
// Navigation
// ====================================
class Navigation {
    constructor() {
        this.nav = document.getElementById('mainNav');
        this.navToggle = document.getElementById('navToggle');
        this.navMenu = document.getElementById('navMenu');
        this.navLinks = document.querySelectorAll('[data-nav-link]');
        
        this.init();
    }
    
    init() {
        // Scroll effect
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                this.nav.classList.add('scrolled');
            } else {
                this.nav.classList.remove('scrolled');
            }
        });
        
        // Mobile menu toggle
        this.navToggle.addEventListener('click', () => {
            this.navToggle.classList.toggle('active');
            this.navMenu.classList.toggle('active');
            document.body.style.overflow = this.navMenu.classList.contains('active') ? 'hidden' : 'auto';
        });
        
        // Active link on scroll
        this.setupScrollSpy();
        
        // Smooth scroll
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const target = document.getElementById(targetId);
                
                if (target) {
                    const navHeight = this.nav.offsetHeight;
                    const targetPosition = target.offsetTop - navHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu
                    this.navToggle.classList.remove('active');
                    this.navMenu.classList.remove('active');
                    document.body.style.overflow = 'auto';
                }
            });
        });
    }
    
    setupScrollSpy() {
        const sections = document.querySelectorAll('section[id]');
        
        window.addEventListener('scroll', () => {
            const scrollY = window.pageYOffset;
            
            sections.forEach(section => {
                const sectionHeight = section.offsetHeight;
                const sectionTop = section.offsetTop - 150;
                const sectionId = section.getAttribute('id');
                
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    this.navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        });
    }
}

// ====================================
// Three.js Hero Scene
// ====================================
class HeroScene {
    constructor() {
        this.canvas = document.getElementById('heroCanvas');
        if (!this.canvas) return;
        
        this.init();
    }
    
    init() {
        // Setup
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        renderer = new THREE.WebGLRenderer({ 
            canvas: this.canvas, 
            alpha: true,
            antialias: true 
        });
        
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        camera.position.z = 5;
        
        // Create neural network structure
        this.createNeuralNetwork();
        
        // Create floating particles
        this.createParticles();
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);
        
        const pointLight = new THREE.PointLight(0x00d4ff, 1, 100);
        pointLight.position.set(0, 0, 10);
        scene.add(pointLight);
        
        // Animation
        this.animate();
        
        // Resize handler
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    createNeuralNetwork() {
        const geometry = new THREE.SphereGeometry(0.05, 16, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0x00d4ff,
            emissive: 0x00d4ff,
            emissiveIntensity: 0.5
        });
        
        // Create nodes
        const nodes = [];
        const layers = [5, 7, 7, 5]; // Neural network layers
        const spacing = 1.5;
        
        layers.forEach((count, layerIndex) => {
            const layerNodes = [];
            const offsetX = (layerIndex - layers.length / 2) * spacing;
            
            for (let i = 0; i < count; i++) {
                const offsetY = (i - count / 2) * 0.5;
                const node = new THREE.Mesh(geometry, material.clone());
                node.position.set(offsetX, offsetY, 0);
                scene.add(node);
                layerNodes.push(node);
                nodes.push(node);
            }
        });
        
        // Create connections
        const lineMaterial = new THREE.LineBasicMaterial({ 
            color: 0x00d4ff, 
            transparent: true, 
            opacity: 0.2 
        });
        
        for (let i = 0; i < layers.length - 1; i++) {
            const startLayer = i;
            const endLayer = i + 1;
            
            // Connect each node in current layer to each node in next layer
            for (let j = 0; j < layers[startLayer]; j++) {
                for (let k = 0; k < layers[endLayer]; k++) {
                    const startIndex = layers.slice(0, startLayer).reduce((a, b) => a + b, 0) + j;
                    const endIndex = layers.slice(0, endLayer).reduce((a, b) => a + b, 0) + k;
                    
                    const points = [
                        nodes[startIndex].position,
                        nodes[endIndex].position
                    ];
                    
                    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
                    const line = new THREE.Line(lineGeometry, lineMaterial);
                    scene.add(line);
                }
            }
        }
        
        this.nodes = nodes;
    }
    
    createParticles() {
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];
        
        for (let i = 0; i < config.particleCount; i++) {
            const x = (Math.random() - 0.5) * 20;
            const y = (Math.random() - 0.5) * 20;
            const z = (Math.random() - 0.5) * 20;
            
            positions.push(x, y, z);
            
            const color = new THREE.Color();
            color.setHSL(0.5 + Math.random() * 0.2, 0.7, 0.5);
            colors.push(color.r, color.g, color.b);
        }
        
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        this.particleSystem = new THREE.Points(geometry, material);
        scene.add(this.particleSystem);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Smooth camera movement based on mouse
        targetX = mouseX * 0.5;
        targetY = mouseY * 0.5;
        
        camera.position.x += (targetX - camera.position.x) * 0.05;
        camera.position.y += (targetY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
        
        // Rotate neural network nodes
        if (this.nodes) {
            this.nodes.forEach((node, i) => {
                node.rotation.x += 0.01;
                node.rotation.y += 0.01;
                node.position.y += Math.sin(Date.now() * 0.001 + i) * 0.0005;
            });
        }
        
        // Rotate particle system
        if (this.particleSystem) {
            this.particleSystem.rotation.y += 0.0005;
            this.particleSystem.rotation.x = mouseY * 0.1;
        }
        
        renderer.render(scene, camera);
    }
    
    onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

// ====================================
// Particle Background
// ====================================
class ParticleBackground {
    constructor() {
        this.container = document.getElementById('particles');
        if (!this.container) return;
        
        this.particles = [];
        this.particleCount = 30;
        
        this.init();
    }
    
    init() {
        for (let i = 0; i < this.particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: 4px;
                height: 4px;
                background: radial-gradient(circle, #00d4ff, transparent);
                border-radius: 50%;
                pointer-events: none;
                opacity: ${Math.random() * 0.5 + 0.3};
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${Math.random() * 10 + 10}s linear infinite;
            `;
            
            this.container.appendChild(particle);
            this.particles.push(particle);
        }
        
        // Add keyframe animation dynamically
        if (!document.getElementById('particle-animation')) {
            const style = document.createElement('style');
            style.id = 'particle-animation';
            style.textContent = `
                @keyframes float {
                    0%, 100% { transform: translate(0, 0); }
                    25% { transform: translate(10px, -10px); }
                    50% { transform: translate(-10px, 10px); }
                    75% { transform: translate(-10px, -10px); }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// ====================================
// Counter Animation
// ====================================
class CounterAnimation {
    constructor() {
        this.counters = document.querySelectorAll('[data-count]');
        this.animated = false;
        
        if (this.counters.length === 0) return;
        
        this.init();
    }
    
    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animated) {
                    this.animated = true;
                    this.animateCounters();
                }
            });
        }, { threshold: 0.5 });
        
        this.counters.forEach(counter => observer.observe(counter));
    }
    
    animateCounters() {
        this.counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-count'));
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                current += step;
                if (current < target) {
                    counter.textContent = Math.floor(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target + (target === 98 ? '%' : '+');
                }
            };
            
            updateCounter();
        });
    }
}

// ====================================
// Card Scroll Animation (Simple & Reliable)
// ====================================
class CardScrollAnimation {
    constructor() {
        this.cards = document.querySelectorAll('.service-card, .project-card');
        console.log(`CardScrollAnimation: Found ${this.cards.length} cards`);
        this.init();
    }

    init() {
        if (this.cards.length === 0) return;

        // Create IntersectionObserver
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    // Optional: stop observing after animation
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        });

        // Observe all cards
        this.cards.forEach(card => {
            observer.observe(card);
        });
    }
}

// ====================================
// Scroll Reveal Animation
// ====================================
class ScrollReveal {
    constructor() {
        this.elements = document.querySelectorAll('[data-scroll-reveal]');
        
        console.log(`ScrollReveal: Found ${this.elements.length} elements to reveal`);
        
        // IMMEDIATELY reveal ALL elements - no animation, no delay
        this.elements.forEach(el => {
            el.classList.add('revealed');
            el.style.opacity = '1';
            el.style.visibility = 'visible';
            el.style.transform = 'translateY(0)';
        });
        
        console.log('All elements forcibly revealed!');
    }
}

// ====================================
// 3D Service Icons
// ====================================
class ServiceIcons {
    constructor() {
        this.icons = document.querySelectorAll('.icon-3d');
        
        if (this.icons.length === 0) return;
        
        this.init();
    }
    
    init() {
        this.icons.forEach(icon => {
            const card = icon.closest('.service-card');
            
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                
                icon.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            });
            
            card.addEventListener('mouseleave', () => {
                icon.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
            });
        });
    }
}

// ====================================
// Orbital System Animation
// ====================================
class OrbitalSystem {
    constructor() {
        this.system = document.getElementById('orbitalSystem');
        
        if (!this.system) {
            console.log('Orbital system element not found');
            return;
        }
        
        this.orbits = this.system.querySelectorAll('.orbit');
        this.centerCore = this.system.querySelector('.center-core');
        
        console.log(`Orbital system initialized with ${this.orbits.length} orbits`);
        this.init();
    }
    
    init() {
        // Verify animations are running
        this.orbits.forEach((orbit, index) => {
            const computedStyle = window.getComputedStyle(orbit);
            const animation = computedStyle.animation || computedStyle.webkitAnimation;
            console.log(`Orbit ${index + 1} animation:`, animation);
        });
        
        // Add mouse tracking for 3D tilt effect
        this.system.addEventListener('mousemove', (e) => {
            const rect = this.system.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            this.system.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        this.system.addEventListener('mouseleave', () => {
            this.system.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
        });
        
        // Add hover effect to center core
        if (this.centerCore) {
            this.centerCore.addEventListener('mouseenter', () => {
                this.centerCore.style.animationPlayState = 'paused';
                this.centerCore.style.transform = 'scale(1.2)';
                this.centerCore.style.boxShadow = '0 0 80px rgba(0, 212, 255, 1)';
            });
            
            this.centerCore.addEventListener('mouseleave', () => {
                this.centerCore.style.animationPlayState = 'running';
                this.centerCore.style.transform = '';
                this.centerCore.style.boxShadow = '';
            });
        }
    }
}

// ====================================
// Contact Form Handler
// ====================================
class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');
        
        if (!this.form) return;
        
        this.init();
    }
    
    init() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this.form);
            const data = Object.fromEntries(formData);
            
            // Simulate form submission
            console.log('Form submitted:', data);
            
            // Show success message
            this.showSuccess();
            
            // Reset form
            this.form.reset();
        });
        
        // Add focus animations
        const inputs = this.form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.style.transform = 'translateX(4px)';
            });
            
            input.addEventListener('blur', () => {
                input.parentElement.style.transform = 'translateX(0)';
            });
        });
    }
    
    showSuccess() {
        const button = this.form.querySelector('.btn-submit');
        const originalText = button.querySelector('.btn-text').textContent;
        
        button.querySelector('.btn-text').textContent = 'Message Sent!';
        button.style.background = 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)';
        
        setTimeout(() => {
            button.querySelector('.btn-text').textContent = originalText;
            button.style.background = '';
        }, 3000);
    }
}

// ====================================
// Back to Top Button
// ====================================
class BackToTop {
    constructor() {
        this.button = document.getElementById('backToTop');
        
        if (!this.button) return;
        
        this.init();
    }
    
    init() {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                this.button.classList.add('visible');
            } else {
                this.button.classList.remove('visible');
            }
        });
        
        this.button.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// ====================================
// GSAP Animations (Optional Enhancement)
// ====================================
function initGSAPAnimations() {
    if (typeof gsap === 'undefined') return;
    
    gsap.registerPlugin(ScrollTrigger);
    
    // Hero title animation
    gsap.from('.hero-title', {
        duration: 1,
        y: 100,
        opacity: 0,
        ease: 'power4.out',
        delay: 0.5
    });
    
    // Service cards stagger
    gsap.from('.service-card', {
        scrollTrigger: {
            trigger: '.services',
            start: 'top center'
        },
        duration: 0.8,
        y: 100,
        opacity: 0,
        stagger: 0.2,
        ease: 'power3.out'
    });
    
    // Project cards stagger
    gsap.from('.project-card', {
        scrollTrigger: {
            trigger: '.portfolio',
            start: 'top center'
        },
        duration: 0.8,
        y: 100,
        opacity: 0,
        stagger: 0.15,
        ease: 'power3.out'
    });
}

// ====================================
// AI Text Generator Demo
// ====================================
let isGenerating = false;

function generateAIText() {
    if (isGenerating) return;
    
    const input = document.getElementById('aiInput');
    const output = document.getElementById('aiOutput');
    const prompt = input.value.trim();
    
    if (!prompt) {
        output.innerHTML = '<p style="color: #ff6b6b;">Please enter a topic or prompt first!</p>';
        return;
    }
    
    isGenerating = true;
    output.innerHTML = '<p class="demo-placeholder">🤖 AI is thinking...</p>';
    
    // Simulate AI generation with realistic delay
    setTimeout(() => {
        const responses = [
            `Fascinating topic! Based on "${prompt}", here's an AI-generated insight: This represents a cutting-edge application of machine learning where neural networks process complex patterns to deliver intelligent solutions. The technology leverages transformer architectures and attention mechanisms to understand context at a deep level, enabling unprecedented accuracy in predictions and recommendations.`,
            `Analyzing "${prompt}"... Our AI models suggest this is a perfect use case for deep learning applications. By implementing convolutional neural networks (CNNs) for pattern recognition and recurrent neural networks (RNNs) for sequential data processing, we can achieve remarkable results. The system would benefit from transfer learning and fine-tuning on domain-specific datasets.`,
            `Great choice with "${prompt}"! This domain particularly benefits from natural language processing (NLP) and computer vision integration. Using state-of-the-art models like GPT-4 and CLIP, we can create multimodal AI systems that understand both textual and visual context, opening up exciting possibilities for automated content generation and analysis.`
        ];
        
        const response = responses[Math.floor(Math.random() * responses.length)];
        
        // Typing effect
        let i = 0;
        output.innerHTML = '<p style="color: #00d4ff;"></p>';
        const textElement = output.querySelector('p');
        
        const typeInterval = setInterval(() => {
            if (i < response.length) {
                textElement.textContent += response.charAt(i);
                i++;
            } else {
                clearInterval(typeInterval);
                isGenerating = false;
            }
        }, 20);
    }, 1500);
}

// ====================================
// Code Syntax Highlighting Demo
// ====================================
class CodeHighlighter {
    constructor() {
        this.codeDisplay = document.getElementById('codeDisplay');
        this.codeExamples = [
            `function createMagic() {
  const ai = new NeuralNetwork();
  ai.train(data);
  return ai.predict();
}`,
            `async function deployModel() {
  const model = await tf.loadLayersModel('model.json');
  const predictions = model.predict(inputTensor);
  return predictions.dataSync();
}`,
            `class AIAgent {
  constructor(config) {
    this.brain = new DeepNetwork(config);
    this.memory = new ReplayBuffer();
  }
  
  async learn(experience) {
    this.memory.add(experience);
    await this.brain.train(this.memory.sample());
  }
}`
        ];
        this.currentIndex = 0;
        
        if (this.codeDisplay) {
            setInterval(() => this.rotateCode(), 5000);
        }
    }
    
    rotateCode() {
        this.currentIndex = (this.currentIndex + 1) % this.codeExamples.length;
        this.animateCodeChange();
    }
    
    animateCodeChange() {
        this.codeDisplay.style.opacity = '0';
        setTimeout(() => {
            this.codeDisplay.textContent = this.codeExamples[this.currentIndex];
            this.codeDisplay.style.opacity = '1';
        }, 300);
    }
}

// ====================================
// 3D Demo Scene
// ====================================
class DemoScene {
    constructor() {
        this.canvas = document.getElementById('demoCanvas');
        if (!this.canvas) return;
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.mesh = null;
        this.rotationAxis = { x: 0.01, y: 0.01, z: 0 };
        
        this.init();
    }
    
    init() {
        // Setup scene
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.canvas.offsetWidth / this.canvas.offsetHeight,
            0.1,
            1000
        );
        
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: this.canvas,
            alpha: true,
            antialias: true 
        });
        
        this.renderer.setSize(this.canvas.offsetWidth, this.canvas.offsetHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Create geometric shape
        this.createGeometry();
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        const pointLight1 = new THREE.PointLight(0x00d4ff, 1);
        pointLight1.position.set(5, 5, 5);
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x8b5cf6, 1);
        pointLight2.position.set(-5, -5, 5);
        this.scene.add(pointLight2);
        
        this.camera.position.z = 5;
        
        // Start animation
        this.animate();
        
        // Resize handler
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    createGeometry() {
        // Create a complex geometric shape
        const geometry = new THREE.IcosahedronGeometry(1.5, 1);
        const material = new THREE.MeshStandardMaterial({
            color: 0x00d4ff,
            emissive: 0x00d4ff,
            emissiveIntensity: 0.2,
            metalness: 0.8,
            roughness: 0.2,
            wireframe: false
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.mesh);
        
        // Add wireframe overlay
        const wireframeGeometry = new THREE.IcosahedronGeometry(1.52, 1);
        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: 0x00d4ff,
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });
        
        const wireframeMesh = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
        this.scene.add(wireframeMesh);
        this.wireframeMesh = wireframeMesh;
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        if (this.mesh) {
            this.mesh.rotation.x += this.rotationAxis.x;
            this.mesh.rotation.y += this.rotationAxis.y;
            this.mesh.rotation.z += this.rotationAxis.z;
        }
        
        if (this.wireframeMesh) {
            this.wireframeMesh.rotation.x += this.rotationAxis.x;
            this.wireframeMesh.rotation.y += this.rotationAxis.y;
            this.wireframeMesh.rotation.z += this.rotationAxis.z;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        if (!this.canvas) return;
        
        this.camera.aspect = this.canvas.offsetWidth / this.canvas.offsetHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.canvas.offsetWidth, this.canvas.offsetHeight);
    }
    
    setRotation(axis) {
        this.rotationAxis = { x: 0, y: 0, z: 0 };
        this.rotationAxis[axis] = 0.03;
    }
    
    reset() {
        this.rotationAxis = { x: 0.01, y: 0.01, z: 0 };
        if (this.mesh) {
            this.mesh.rotation.set(0, 0, 0);
        }
        if (this.wireframeMesh) {
            this.wireframeMesh.rotation.set(0, 0, 0);
        }
    }
}

// Global demo scene instance
let demoScene;

// Control functions
function rotateModel(axis) {
    if (demoScene) {
        demoScene.setRotation(axis);
    }
}

function resetModel() {
    if (demoScene) {
        demoScene.reset();
    }
}

// ====================================
// Tech Stack Interactive Animations
// ====================================
class TechStackAnimator {
    constructor() {
        this.techItems = document.querySelectorAll('.tech-item');
        
        if (this.techItems.length === 0) return;
        
        this.init();
    }
    
    init() {
        this.techItems.forEach((item, index) => {
            // Stagger animation on scroll
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'translateY(0)';
                        }, index * 50);
                    }
                });
            }, { threshold: 0.1 });
            
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
            item.style.transition = 'all 0.5s ease';
            
            observer.observe(item);
            
            // Add click effect
            item.addEventListener('click', () => {
                this.showTechInfo(item.textContent);
            });
        });
    }
    
    showTechInfo(techName) {
        console.log(`Tech info for: ${techName}`);
        // Could show a modal or tooltip with tech information
    }
}

// ====================================
// Testimonials Slider Enhancement
// ====================================
class TestimonialsSlider {
    constructor() {
        this.testimonials = document.querySelectorAll('.testimonial-card');
        
        if (this.testimonials.length === 0) return;
        
        this.init();
    }
    
    init() {
        this.testimonials.forEach(card => {
            card.addEventListener('mouseenter', () => {
                this.pauseAutoScroll();
            });
            
            card.addEventListener('mouseleave', () => {
                this.resumeAutoScroll();
            });
        });
    }
    
    pauseAutoScroll() {
        // Pause any auto-scroll functionality
    }
    
    resumeAutoScroll() {
        // Resume auto-scroll
    }
}

// ====================================
// Advanced Particle System
// ====================================
class AdvancedParticleSystem {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 0;
            opacity: 0.5;
        `;
        
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.appendChild(this.canvas);
            this.ctx = this.canvas.getContext('2d');
            this.particles = [];
            this.particleCount = 100;
            
            this.resize();
            this.createParticles();
            this.animate();
            
            window.addEventListener('resize', () => this.resize());
        }
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createParticles() {
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Wrap around edges
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(0, 212, 255, ${particle.opacity})`;
            this.ctx.fill();
            
            // Draw connections
            this.particles.forEach(other => {
                const dx = particle.x - other.x;
                const dy = particle.y - other.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(other.x, other.y);
                    this.ctx.strokeStyle = `rgba(0, 212, 255, ${0.1 * (1 - distance / 100)})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// ====================================
// Metrics Counter Animation
// ====================================
class MetricsCounter {
    constructor() {
        this.counters = document.querySelectorAll('.metric-value');
        this.hasAnimated = false;
        this.init();
    }

    init() {
        if (this.counters.length === 0) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.hasAnimated) {
                    this.hasAnimated = true;
                    this.animateCounters();
                }
            });
        }, {
            threshold: 0.3
        });

        const metricsSection = document.querySelector('.metrics-section');
        if (metricsSection) {
            observer.observe(metricsSection);
        }
    }

    animateCounters() {
        this.counters.forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-count') || counter.getAttribute('data-target'));
            if (isNaN(target) || !target) {
                console.error('Invalid target value for counter:', counter);
                return;
            }
            const suffix = counter.getAttribute('data-suffix') || '';
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16); // 60 FPS
            let current = 0;

            const updateCounter = () => {
                if (current < target) {
                    current += increment;
                    if (current > target) current = target;
                    
                    // Format the number
                    let displayValue = current;
                    if (target >= 1000000000) { // Billions
                        displayValue = (current / 1000000000).toFixed(1);
                    } else if (target >= 1000000) { // Millions
                        displayValue = (current / 1000000).toFixed(0);
                    } else {
                        displayValue = Math.floor(current);
                    }
                    
                    counter.textContent = displayValue;
                    requestAnimationFrame(updateCounter);
                } else {
                    // Final value
                    let finalValue = target;
                    if (target >= 1000000000) {
                        finalValue = (target / 1000000000).toFixed(1);
                    } else if (target >= 1000000) {
                        finalValue = (target / 1000000).toFixed(0);
                    }
                    counter.textContent = finalValue;
                }
            };

            requestAnimationFrame(updateCounter);
        });
    }
}

// ====================================
// Initialize Everything
// ====================================
// Remove no-js class to enable JavaScript-dependent styles
document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    // Core functionality
    new ScrollProgress();
    new LoadingScreen();
    new CustomCursor();
    new Navigation();
    new HeroScene();
    new ParticleBackground();
    new CounterAnimation();
    new ScrollReveal();
    new ServiceIcons();
    new OrbitalSystem();
    new ContactForm();
    new BackToTop();
    
    // Card scroll animations
    new CardScrollAnimation();
    
    // New enhanced features
    new CodeHighlighter();
    demoScene = new DemoScene();
    new TechStackAnimator();
    new TestimonialsSlider();
    new AdvancedParticleSystem();
    new MetricsCounter();
    
    // Optional GSAP animations
    setTimeout(initGSAPAnimations, 500);
    
    console.log('🚀 nullstop website initialized successfully!');
    console.log('✨ Ultra-enhanced mode activated!');
});

// ====================================
// Performance Optimization
// ====================================
// Debounce function for scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for mousemove events
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Lazy load images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ====================================
// Error Handling
// ====================================
window.addEventListener('error', (e) => {
    console.error('Error caught:', e.error);
});

// ====================================
// Accessibility Enhancements
// ====================================
document.addEventListener('keydown', (e) => {
    // Escape key closes mobile menu
    if (e.key === 'Escape') {
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navMenu.classList.contains('active')) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }
});

// Focus trap for mobile menu
function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select'
    );
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];
    
    element.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            if (e.shiftKey && document.activeElement === firstFocusable) {
                lastFocusable.focus();
                e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === lastFocusable) {
                firstFocusable.focus();
                e.preventDefault();
            }
        }
    });
}

// ====================================
// Analytics & Tracking (Placeholder)
// ====================================
function trackEvent(category, action, label) {
    console.log('Event tracked:', { category, action, label });
    // Implement actual analytics here (Google Analytics, etc.)
}

// Track button clicks
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
        trackEvent('Button', 'Click', btn.textContent.trim());
    });
});

// Track section views
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            trackEvent('Section', 'View', entry.target.id);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('section[id]').forEach(section => {
    sectionObserver.observe(section);
});
