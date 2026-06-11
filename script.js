// DOM Elements
const hueSlider = document.getElementById('hue');
const satSlider = document.getElementById('saturation');
const lightSlider = document.getElementById('lightness');
const previewBox = document.getElementById('previewBox');
const hexOutput = document.getElementById('hexOutput');
const rgbOutput = document.getElementById('rgbOutput');

// Track if the user is actively typing to prevent sliders from overwriting input
let isUserTyping = false;

// ─── Update UI from Sliders ───────────────────────────────────────────────────
function updateColorFromSliders() {
    if (isUserTyping) return; // Don't overwrite active user input

    const h = parseInt(hueSlider.value);
    const s = parseInt(satSlider.value);
    const l = parseInt(lightSlider.value);

    const rgb = hslToRgb(h, s, l);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);

    previewBox.style.backgroundColor = `hsl(${h}, ${s}%, ${l}%)`;
    hexOutput.value = hex.toUpperCase();
    rgbOutput.value = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

// ─── Sync sliders without triggering their event listeners ───────────────────
function updateSliders(h, s, l) {
    hueSlider.value = h;
    satSlider.value = s;
    lightSlider.value = l;
}

// ─── Focus / Blur Guards ──────────────────────────────────────────────────────
[hexOutput, rgbOutput].forEach(input => {
    input.addEventListener('focus', () => {
        isUserTyping = true;
    });

    // On blur: apply whatever the user typed (don't revert to slider state)
    input.addEventListener('blur', () => {
        isUserTyping = false;
        // Re-parse the current value to ensure everything is in sync
        if (input === hexOutput) {
            applyHexValue(hexOutput.value);
        } else {
            applyRgbValue(rgbOutput.value);
        }
    });
});

// ─── HEX Input Handler ────────────────────────────────────────────────────────
hexOutput.addEventListener('input', (e) => {
    applyHexValue(e.target.value);
});

function applyHexValue(rawHex) {
    let hex = rawHex.trim();

    // Allow user to clear or start typing without forcing a reset
    if (hex === '' || hex === '#') return;

    // Auto-prepend '#' if missing
    if (!hex.startsWith('#')) {
        hex = '#' + hex;
    }

    // Validate: accept 3-digit or 6-digit hex
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

    if (hexRegex.test(hex)) {
        // Expand 3-digit shorthand to 6-digit
        if (hex.length === 4) {
            hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
        }

        const r = parseInt(hex.substring(1, 3), 16);
        const g = parseInt(hex.substring(3, 5), 16);
        const b = parseInt(hex.substring(5, 7), 16);

        const hsl = rgbToHsl(r, g, b);

        previewBox.style.backgroundColor = hex;
        // Only update RGB if user isn't editing that field
        if (document.activeElement !== rgbOutput) {
            rgbOutput.value = `rgb(${r}, ${g}, ${b})`;
        }
        updateSliders(hsl.h, hsl.s, hsl.l);
    }
}

// ─── RGB Input Handler ────────────────────────────────────────────────────────
rgbOutput.addEventListener('input', (e) => {
    applyRgbValue(e.target.value);
});

function applyRgbValue(rawRgb) {
    const rgbText = rawRgb.trim();

    // Fixed regex: no \b, handles both "64, 191, 191" and "rgb(64, 191, 191)"
    const match = rgbText.match(/(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);

    if (match) {
        const r = Math.min(255, parseInt(match[1]));
        const g = Math.min(255, parseInt(match[2]));
        const b = Math.min(255, parseInt(match[3]));

        const hex = rgbToHex(r, g, b);
        const hsl = rgbToHsl(r, g, b);

        previewBox.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        // Only update HEX if user isn't editing that field
        if (document.activeElement !== hexOutput) {
            hexOutput.value = hex.toUpperCase();
        }
        updateSliders(hsl.h, hsl.s, hsl.l);
    }
}

// ─── Math Conversions ─────────────────────────────────────────────────────────

function hslToRgb(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return {
        r: Math.round(255 * f(0)),
        g: Math.round(255 * f(8)),
        b: Math.round(255 * f(4))
    };
}

function rgbToHex(r, g, b) {
    const toHex = c => c.toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    };
}

// ─── Clipboard ────────────────────────────────────────────────────────────────
function copyToClipboard(id) {
    const inputElement = document.getElementById(id);
    if (!inputElement.value) return;

    inputElement.select();
    navigator.clipboard.writeText(inputElement.value).then(() => {
        const btn = inputElement.nextElementSibling;
        const originalText = btn.innerText;
        btn.innerText = 'Copied!';
        btn.style.background = '#10b981';
        setTimeout(() => {
            btn.innerText = originalText;
            btn.style.background = '';
        }, 1500);
    });
}

// ─── Slider Listeners ─────────────────────────────────────────────────────────
hueSlider.addEventListener('input', updateColorFromSliders);
satSlider.addEventListener('input', updateColorFromSliders);
lightSlider.addEventListener('input', updateColorFromSliders);

// ─── Initialize ───────────────────────────────────────────────────────────────
updateColorFromSliders();