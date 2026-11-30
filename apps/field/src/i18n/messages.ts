/** UI languages. English is the default; the list order is the order the switcher shows. */
export const LANGUAGES = ["en", "kn", "hi", "ml"] as const;
export type Language = (typeof LANGUAGES)[number];

/** Each language written in its own script, so a worker can find theirs whatever language the UI is in. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  kn: "ಕನ್ನಡ",
  hi: "हिन्दी",
  ml: "മലയാളം",
};

// English is the source of truth: its keys define MessageKey, and TypeScript then refuses to compile
// if Kannada or Hindi miss one. {name} marks a value filled in by t(key, { name }).
// Copy rule: plain words a worker uses. No "sync", "queue" or "upload", in any language.
const en = {
  appTitle: "Sahayak",
  languageLabel: "Language",

  // Record screen
  holdToRecord: "Hold to speak",
  holdToRecordLabel: "Hold to record",
  idleHint: "Say what you see and where.",
  recordingTitle: "Recording…",
  recordingLabel: "Recording, release to stop",
  recordingHint: "Release to save. Slide left to cancel.",
  cancelHint: "Release to cancel",
  micDenied: "The microphone is blocked. Allow it in your browser settings, then try again.",
  noMicrophone: "No microphone found.",
  recordUnsupported: "This browser can't record audio.",
  recordFailed: "Couldn't record. Please try again.",
  tooShort: "Too short. Hold the button while you speak.",
  addPhoto: "Add photo",
  removePhoto: "Remove photo",
  photoAlt: "Photo of the problem",
  lastRecording: "Last recording",
  locationLabel: "Location",
  locating: "Finding your location…",
  locationUnavailable: "Location not available",

  // Report status (shown once reports are saved on the phone, step 2.4)
  savedOnPhone: "Saved on phone",
  sendingProgress: "Sending {current} of {total}",
  sent: "Sent",
  couldntSend: "Couldn't send · retry",
};

export type MessageKey = keyof typeof en;
export type Catalogue = Record<MessageKey, string>;

// First-pass translations written without a native review: have a Kannada and a Hindi speaker check them
// (especially tone and the "retry" phrasing) before real workers see them.
const kn: Catalogue = {
  appTitle: "ಸಹಾಯಕ್",
  languageLabel: "ಭಾಷೆ",

  holdToRecord: "ಹಿಡಿದು ಮಾತನಾಡಿ",
  holdToRecordLabel: "ರೆಕಾರ್ಡ್ ಮಾಡಲು ಹಿಡಿಯಿರಿ",
  idleHint: "ನೀವು ಏನು ನೋಡಿದಿರಿ, ಎಲ್ಲಿ ಎಂದು ಹೇಳಿ.",
  recordingTitle: "ರೆಕಾರ್ಡ್ ಆಗುತ್ತಿದೆ…",
  recordingLabel: "ರೆಕಾರ್ಡ್ ಆಗುತ್ತಿದೆ, ನಿಲ್ಲಿಸಲು ಬಿಡಿ",
  recordingHint: "ಬಿಟ್ಟರೆ ಉಳಿಸಲಾಗುತ್ತದೆ. ರದ್ದುಮಾಡಲು ಎಡಕ್ಕೆ ಸರಿಸಿ.",
  cancelHint: "ರದ್ದುಮಾಡಲು ಬಿಡಿ",
  micDenied: "ಮೈಕ್ರೊಫೋನ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಅನುಮತಿಸಿ, ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  noMicrophone: "ಮೈಕ್ರೊಫೋನ್ ಸಿಗಲಿಲ್ಲ.",
  recordUnsupported: "ಈ ಬ್ರೌಸರ್ ಆಡಿಯೋ ರೆಕಾರ್ಡ್ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.",
  recordFailed: "ರೆಕಾರ್ಡ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  tooShort: "ತುಂಬಾ ಚಿಕ್ಕದು. ಮಾತನಾಡುವಾಗ ಬಟನ್ ಹಿಡಿದಿರಿ.",
  addPhoto: "ಫೋಟೋ ಸೇರಿಸಿ",
  removePhoto: "ಫೋಟೋ ತೆಗೆಯಿರಿ",
  photoAlt: "ಸಮಸ್ಯೆಯ ಫೋಟೋ",
  lastRecording: "ಕೊನೆಯ ರೆಕಾರ್ಡಿಂಗ್",
  locationLabel: "ಸ್ಥಳ",
  locating: "ನಿಮ್ಮ ಸ್ಥಳ ಹುಡುಕಲಾಗುತ್ತಿದೆ…",
  locationUnavailable: "ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ",

  savedOnPhone: "ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ",
  sendingProgress: "{total} ರಲ್ಲಿ {current} ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ",
  sent: "ಕಳುಹಿಸಲಾಗಿದೆ",
  couldntSend: "ಕಳುಹಿಸಲು ಆಗಲಿಲ್ಲ · ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
};

const hi: Catalogue = {
  appTitle: "सहायक",
  languageLabel: "भाषा",

  holdToRecord: "दबाकर बोलें",
  holdToRecordLabel: "रिकॉर्ड करने के लिए दबाए रखें",
  idleHint: "जो देखें और कहाँ, वह बोलें।",
  recordingTitle: "रिकॉर्ड हो रहा है…",
  recordingLabel: "रिकॉर्ड हो रहा है, रोकने के लिए छोड़ें",
  recordingHint: "छोड़ने पर सहेजा जाएगा। रद्द करने के लिए बाईं ओर खिसकाएँ।",
  cancelHint: "रद्द करने के लिए छोड़ें",
  micDenied: "माइक्रोफ़ोन बंद है। ब्राउज़र सेटिंग में अनुमति दें, फिर दोबारा कोशिश करें।",
  noMicrophone: "माइक्रोफ़ोन नहीं मिला।",
  recordUnsupported: "यह ब्राउज़र ऑडियो रिकॉर्ड नहीं कर सकता।",
  recordFailed: "रिकॉर्ड नहीं हो सका। फिर कोशिश करें।",
  tooShort: "बहुत छोटा। बोलते समय बटन दबाए रखें।",
  addPhoto: "फ़ोटो जोड़ें",
  removePhoto: "फ़ोटो हटाएँ",
  photoAlt: "समस्या की फ़ोटो",
  lastRecording: "आख़िरी रिकॉर्डिंग",
  locationLabel: "स्थान",
  locating: "आपका स्थान खोजा जा रहा है…",
  locationUnavailable: "स्थान उपलब्ध नहीं",

  savedOnPhone: "फ़ोन में सहेजा गया",
  sendingProgress: "{total} में से {current} भेजी जा रही हैं",
  sent: "भेज दिया गया",
  couldntSend: "भेज नहीं सके · फिर कोशिश करें",
};

const ml: Catalogue = {
  appTitle: "സഹായക്",
  languageLabel: "ഭാഷ",

  holdToRecord: "അമർത്തിപ്പിടിച്ച് സംസാരിക്കൂ",
  holdToRecordLabel: "റെക്കോർഡ് ചെയ്യാൻ അമർത്തിപ്പിടിക്കുക",
  idleHint: "നിങ്ങൾ കാണുന്നത് എന്താണെന്നും എവിടെയാണെന്നും പറയൂ.",
  recordingTitle: "റെക്കോർഡ് ചെയ്യുന്നു…",
  recordingLabel: "റെക്കോർഡ് ചെയ്യുന്നു, നിർത്താൻ വിടുക",
  recordingHint: "വിട്ടാൽ സേവ് ആകും. റദ്ദാക്കാൻ ഇടത്തേക്ക് നീക്കുക.",
  cancelHint: "റദ്ദാക്കാൻ വിടുക",
  micDenied: "മൈക്രോഫോൺ തടഞ്ഞിരിക്കുന്നു. ബ്രൗസർ സെറ്റിംഗ്സിൽ അനുവദിച്ച ശേഷം വീണ്ടും ശ്രമിക്കുക.",
  noMicrophone: "മൈക്രോഫോൺ കണ്ടെത്തിയില്ല.",
  recordUnsupported: "ഈ ബ്രൗസറിന് ഓഡിയോ റെക്കോർഡ് ചെയ്യാൻ കഴിയില്ല.",
  recordFailed: "റെക്കോർഡ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
  tooShort: "വളരെ ചെറുതാണ്. സംസാരിക്കുമ്പോൾ ബട്ടൺ അമർത്തിപ്പിടിക്കുക.",
  addPhoto: "ഫോട്ടോ ചേർക്കുക",
  removePhoto: "ഫോട്ടോ നീക്കം ചെയ്യുക",
  photoAlt: "പ്രശ്നത്തിന്റെ ഫോട്ടോ",
  lastRecording: "അവസാന റെക്കോർഡിംഗ്",
  locationLabel: "സ്ഥലം",
  locating: "നിങ്ങളുടെ സ്ഥലം കണ്ടെത്തുന്നു…",
  locationUnavailable: "സ്ഥലം ലഭ്യമല്ല",

  savedOnPhone: "ഫോണിൽ സൂക്ഷിച്ചിരിക്കുന്നു",
  sendingProgress: "{total}-ൽ {current} അയയ്ക്കുന്നു",
  sent: "അയച്ചു",
  couldntSend: "അയയ്ക്കാനായില്ല · വീണ്ടും ശ്രമിക്കുക",
};

export const CATALOGUES: Record<Language, Catalogue> = { en, kn, hi, ml };
