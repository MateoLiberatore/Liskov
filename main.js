import { SlideRenderer } from './SlideRenderer.js';

class LspPresentation extends HTMLElement {
    
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        
        this.slidesData = [];
        this.currentIndex = 0;
        this.slidesWrapper = null;
        this.slideRenderer = new SlideRenderer(this.createElement.bind(this));
        
        this.loadDataAndRender();
        this.setupKeyboardControls();
    }
    
    createElement(tag, attributes = {}, children = []) {
        const element = document.createElement(tag);

        for (const key in attributes) {
            if (key === 'classList' && Array.isArray(attributes[key])) {
                element.classList.add(...attributes[key]);
            } else if (key === 'textContent') {
                element.textContent = attributes[key];
            } else if (key === 'html') {
                element.innerHTML = attributes[key];
            } else {
                element.setAttribute(key, attributes[key]);
            }
        }

        children.forEach(child => {
            if (child instanceof Node) {
                element.appendChild(child);
            } else if (typeof child === 'string') {
                element.appendChild(document.createTextNode(child)); 
            }
        });

        return element;
    }

    async loadDataAndRender() {
        try {
            const response = await fetch('slides.json');
            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}: Failed to load slides.json.`);
            }
            this.slidesData = await response.json();
            this.render();

        } catch (error) {
            console.error(error);
            this.shadowRoot.textContent = 'Error loading presentation data.';
        }
    }

    render() {
        const styleLink = this.createElement('link', {
            rel: 'stylesheet',
            href: 'style.css'
        });
        this.shadowRoot.appendChild(styleLink);

        const container = this.createElement('div', { classList: ['slider-container'] });
        this.slidesWrapper = this.createElement('div', { classList: ['slides-wrapper'] });

        this.slidesData.forEach(slide => {
            this.slidesWrapper.appendChild(this.slideRenderer.createSlide(slide));
        });

        this.prevButton = this.createElement('button', { classList: ['slider-control', 'prev'], textContent: '❮' });
        this.nextButton = this.createElement('button', { classList: ['slider-control', 'next'], textContent: '❯' });

        this.prevButton.addEventListener('click', () => this.changeSlide(-1));
        this.nextButton.addEventListener('click', () => this.changeSlide(1));

        container.append(this.slidesWrapper, this.prevButton, this.nextButton);
        this.shadowRoot.appendChild(container);
        this.updateButtons();
    }

    setupKeyboardControls() {
        document.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight' || event.key === ' ') {
                this.changeSlide(1);
            } else if (event.key === 'ArrowLeft') {
                this.changeSlide(-1);
            }
        });
    }

    changeSlide(direction) {
        const totalSlides = this.slidesData.length;
        let newIndex = this.currentIndex + direction;

        if (newIndex >= 0 && newIndex < totalSlides) {
            this.currentIndex = newIndex;
            const offset = -this.currentIndex * 100;
            this.slidesWrapper.style.transform = `translateX(${offset}vw)`;
            this.updateButtons();
        }
    }

    updateButtons() {
        this.prevButton.disabled = this.currentIndex === 0;
        this.nextButton.disabled = this.currentIndex === this.slidesData.length - 1;
    }
}

customElements.define('lsp-presentation', LspPresentation);

document.addEventListener('DOMContentLoaded', function() {
    
    const logoImg = document.createElement('img');
    logoImg.src = 'isft_logo.jpg';
    logoImg.alt = 'ISFT Logo';
    
    const logoContainer = document.createElement('div');
    logoContainer.className = 'app-logo';
    logoContainer.appendChild(logoImg);
    
    document.body.appendChild(logoContainer);

    const presentationComponent = document.createElement('lsp-presentation');
    document.body.appendChild(presentationComponent);
});