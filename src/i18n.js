import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Basic translations for demonstration.
// In a real app, these would be in separate JSON files under public/locales/
const resources = {
    en: {
        translation: {
            "welcome": "Welcome to ScholarMatch",
            "discover": "Discover scholarships worth Rs.1,40,000+",
            "login": "Login",
            "dashboard": "Dashboard",
            "scholarships": "Scholarships",
            "applications": "Applications",
            "profile": "Profile",
            "hero_title": "Find Every Scholarship You Deserve.",
            "hero_sub": "One profile. Instant match. Zero confusion.",
            "hero_cta": "Find My Scholarships",
            "hero_secondary": "See How It Works",
            "greeting": "Good evening",
            "qualify_text": "You qualify for scholarships worth",
            "across_text": "across {{count}} matched scholarships",
            "nav_home": "Home",
            "nav_how": "How it Works",
            "nav_features": "Features",
            "nav_about": "About"
        }
    },
    hi: {
        translation: {
            "welcome": "स्कॉलरमैच में आपका स्वागत है",
            "discover": "1,40,000+ रुपये की स्कॉलरशिप खोजें",
            "login": "लॉग इन करें",
            "dashboard": "डैशबोर्ड",
            "scholarships": "छात्रवृत्ति",
            "applications": "आवेदन",
            "profile": "प्रोफ़ाइल",
            "hero_title": "हर वह छात्रवृत्ति खोजें जिसके आप हकदार हैं।",
            "hero_sub": "एक प्रोफ़ाइल। त्वरित मिलान। शून्य भ्रम।",
            "hero_cta": "मेरी छात्रवृत्ति खोजें",
            "hero_secondary": "ये कैसे काम करता है",
            "greeting": "शुभ संध्या",
            "qualify_text": "आप इतनी राशि की छात्रवृत्ति के योग्य हैं",
            "across_text": "{{count}} छात्रवृत्तियों में",
            "nav_home": "होम पेज",
            "nav_how": "यह कैसे काम करता है",
            "nav_features": "विशेषताएं",
            "nav_about": "हमारे बारे में"
        }
    },
    ta: {
        translation: {
            "welcome": "ஸ்காலர்மேட்ச்க்கு வரவேற்கிறோம்",
            "discover": "ரூ. 1,40,000+ மதிப்புள்ள உதவித்தொகைகளைக் கண்டறியவும்",
            "login": "உள்நுழைய",
            "dashboard": "டாஷ்போர்டு",
            "scholarships": "உதவித்தொகை",
            "applications": "விண்ணப்பங்கள்",
            "profile": "சுயவிவரம்",
            "hero_title": "உங்களுக்கு தகுதியான ஒவ்வொரு உதவித்தொகையையும் கண்டறியவும்.",
            "hero_sub": "ஒரு சுயவிவரம். உடனடிப் பொருத்தம். குழப்பம் இல்லை.",
            "hero_cta": "என் உதவித்தொகைகளை கண்டுபிடி",
            "hero_secondary": "எப்படி வேலை செய்கிறது",
            "greeting": "மாலை வணக்கம்",
            "qualify_text": "நீங்கள் இவ்வளவு உதவித்தொகை பெற தகுதியானவர்",
            "across_text": "{{count}} பொருந்திய உதவித்தொகைகளில்",
            "nav_home": "முகப்பு",
            "nav_how": "எப்படி வேலை செய்கிறது",
            "nav_features": "அம்சங்கள்",
            "nav_about": "எங்களை பற்றி"
        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false // React already does escaping
        }
    });

export default i18n;
