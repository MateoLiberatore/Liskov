export class SlideRenderer {
    
    constructor(createElement) {
        this.createElement = createElement;
    }

    _highlightCode(code) {
        code = code.replace(/(.+)(VIOLATION: Unexpected Side Effect)(.+)/g, (match, p1, p2, p3) => {
            return `<span class="comment">${p1}<span class="violation">${p2}</span>${p3}</span>`;
        });
        
        code = code.replace(/\b(class|constructor|function|new|let|var|const|this|super|return|console|log|extends|if)\b/g, '<span class="keyword">$&</span>');
        
        code = code.replace(/(\/\/.*)/g, (match) => {
            if (match.includes('<span class="violation">')) return match;
            return `<span class="comment">${match}</span>`;
        });
        code = code.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$&</span>');

        code = code.replace(/(".*?"|'.*?')/g, '<span class="string">$&</span>');
        
        code = code.replace(/(\b\d+\b)/g, '<span class="number">$&</span>');

        code = code.replace(/\b([A-Z][a-zA-Z]+)\b/g, (match) => {
            if (match.match(/\b(class|constructor|function|new|let|var|const|this|super|return|console|log|extends|if)\b/)) {
                return match;
            }
            return `<span class="class">${match}</span>`;
        });
        
        code = code.replace(/(\.)(\w+)(\s*\()/g, (match, dot, prop, paren) => `${dot}<span class="function">${prop}</span>${paren}`);
        code = code.replace(/(\bthis\.)(\w+)/g, (match, th, prop) => `${th}<span class="property">${prop}</span>`);

        return code;
    }

    createCodeBlock(title, code) {
        const block = this.createElement('div', { classList: ['code-block'] });
        block.appendChild(this.createElement('h4', { textContent: title }));
        const pre = this.createElement('pre');
        const codeElement = this.createElement('code', {});
        
        codeElement.innerHTML = this._highlightCode(code);
        
        pre.appendChild(codeElement);
        block.appendChild(pre);
        return block;
    }

    createSlide(slideData) {
        const slide = this.createElement('div', { classList: ['slide'] });
        const content = this.createElement('div', { classList: ['slide-content', `slide-${slideData.type}`] });

        if (slideData.icon && slideData.type !== 'title') {
            content.appendChild(this.createElement('div', { classList: ['slide-icon'], textContent: slideData.icon }));
        }

        switch (slideData.type) {
            case 'title':
                content.appendChild(this.createElement('h1', { textContent: slideData.title }));
                content.appendChild(this.createElement('h2', { textContent: slideData.subtitle }));
                break;
            
            case 'definition':
            case 'section':
                content.appendChild(this.createElement('h2', { textContent: slideData.title }));
                content.appendChild(this.createElement('p', { textContent: slideData.content }));
                break;
                
            case 'quote':
                content.appendChild(this.createElement('h3', { textContent: slideData.title }));
                content.appendChild(this.createElement('blockquote', { textContent: slideData.content }));
                break;

            case 'code':
                content.appendChild(this.createElement('h2', { textContent: slideData.title }));
                content.appendChild(this.createElement('h3', { textContent: slideData.subtitle }));
                content.appendChild(this.createCodeBlock('', slideData.code));
                break;

            case 'code_split':
                content.classList.add('slide-code-split');
                content.appendChild(this.createElement('h2', { textContent: slideData.title }));
                content.appendChild(this.createElement('h3', { textContent: slideData.subtitle }));

                const wrapper = this.createElement('div', { classList: ['code-wrapper'] });
                wrapper.appendChild(this.createCodeBlock(slideData.code1_title, slideData.code1));
                wrapper.appendChild(this.createCodeBlock(slideData.code2_title, slideData.code2));

                content.appendChild(wrapper);
                break;

            case 'text':
                content.appendChild(this.createElement('h2', { textContent: slideData.title }));
                content.appendChild(this.createElement('h3', { textContent: slideData.subtitle }));
                content.appendChild(this.createElement('p', { textContent: slideData.content }));
                break;

            case 'bullets':
            case 'final':
                content.appendChild(this.createElement('h2', { textContent: slideData.title }));
                if (slideData.subtitle) {
                    content.appendChild(this.createElement('h3', { textContent: slideData.subtitle }));
                }
                const ul = this.createElement('ul');
                slideData.points.forEach(point => {
                    ul.appendChild(this.createElement('li', { textContent: point }));
                });
                content.appendChild(ul);
                break;
        }

        slide.appendChild(content);
        return slide;
    }
}