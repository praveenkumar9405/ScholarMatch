import { createContext, useContext, useState, useEffect } from 'react';
import { useTheme } from './ThemeContext';

const AccessibilityContext = createContext();

export function AccessibilityProvider({ children }) {
    const { theme, setTheme } = useTheme();

    const [fontSize, setFontSize] = useState(() => {
        const saved = localStorage.getItem('a11y-font-size');
        return saved ? parseInt(saved, 10) : 16;
    });

    const [highContrast, setHighContrast] = useState(() => localStorage.getItem('a11y-high-contrast') === 'true');
    const [visualImpaired, setVisualImpaired] = useState(() => localStorage.getItem('a11y-visual-impaired') === 'true');
    const [screenReader, setScreenReader] = useState(() => localStorage.getItem('a11y-screen-reader') === 'true');
    const [dyslexia, setDyslexia] = useState(() => localStorage.getItem('a11y-dyslexia') === 'true');
    const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem('a11y-reduce-motion') === 'true');
    const [colorBlind, setColorBlind] = useState(() => localStorage.getItem('a11y-color-blind') === 'true');

    useEffect(() => {
        localStorage.setItem('a11y-font-size', fontSize);
        document.documentElement.style.fontSize = `${fontSize}px`;
    }, [fontSize]);

    useEffect(() => {
        localStorage.setItem('a11y-high-contrast', highContrast);
        document.body.classList.toggle('a11y-high-contrast', highContrast);
    }, [highContrast]);

    useEffect(() => {
        localStorage.setItem('a11y-visual-impaired', visualImpaired);
        document.body.classList.toggle('a11y-visual-impaired', visualImpaired);
    }, [visualImpaired]);

    useEffect(() => {
        localStorage.setItem('a11y-screen-reader', screenReader);
        document.body.classList.toggle('a11y-screen-reader', screenReader);
    }, [screenReader]);

    useEffect(() => {
        localStorage.setItem('a11y-dyslexia', dyslexia);
        document.body.classList.toggle('a11y-dyslexia', dyslexia);
    }, [dyslexia]);

    useEffect(() => {
        localStorage.setItem('a11y-reduce-motion', reduceMotion);
        document.body.classList.toggle('a11y-reduce-motion', reduceMotion);
    }, [reduceMotion]);

    useEffect(() => {
        localStorage.setItem('a11y-color-blind', colorBlind);
        document.body.classList.toggle('a11y-color-blind', colorBlind);
    }, [colorBlind]);

    const resetValues = () => {
        setHighContrast(false);
        setVisualImpaired(false);
        setScreenReader(false);
        setDyslexia(false);
        setReduceMotion(false);
        setColorBlind(false);
        setFontSize(16);
        setTheme('light');
    };

    return (
        <AccessibilityContext.Provider value={{
            fontSize, setFontSize,
            highContrast, setHighContrast,
            visualImpaired, setVisualImpaired,
            screenReader, setScreenReader,
            dyslexia, setDyslexia,
            reduceMotion, setReduceMotion,
            colorBlind, setColorBlind,
            resetValues
        }}>
            {children}
        </AccessibilityContext.Provider>
    );
}

export const useAccessibility = () => useContext(AccessibilityContext);
