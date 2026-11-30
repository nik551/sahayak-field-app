/** UI languages. English is the default; the list order is the order the switcher shows. */
export const LANGUAGES = ["en", "kn", "hi"] as const;
export type Language = (typeof LANGUAGES)[number];

/** Each language written in its own script, so a worker can find theirs whatever language the UI is in. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  kn: "ಕನ್ನಡ",
  hi: "हिन्दी",
};

// English is the source of truth: its keys define MessageKey, and TypeScript then refuses to compile
// if Kannada or Hindi miss one. {name} marks a value filled in by t(key, { name }).
// Copy rule: plain words a worker uses. No "sync", "queue" or "upload", in any language.
const en = {
  appTitle: "Sahayak",
  languageLabel: "Language",
  actionsHeading: "Actions",
  statusHeading: "Report status",
  sendReport: "Send report",
  addPhoto: "Add photo",
  cancel: "Cancel",
  removePhoto: "Remove photo",
  notAvailable: "Not available",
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
  actionsHeading: "ಕ್ರಿಯೆಗಳು",
  statusHeading: "ವರದಿಯ ಸ್ಥಿತಿ",
  sendReport: "ವರದಿ ಕಳುಹಿಸಿ",
  addPhoto: "ಫೋಟೋ ಸೇರಿಸಿ",
  cancel: "ರದ್ದುಮಾಡಿ",
  removePhoto: "ಫೋಟೋ ತೆಗೆಯಿರಿ",
  notAvailable: "ಲಭ್ಯವಿಲ್ಲ",
  savedOnPhone: "ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ",
  sendingProgress: "{total} ರಲ್ಲಿ {current} ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ",
  sent: "ಕಳುಹಿಸಲಾಗಿದೆ",
  couldntSend: "ಕಳುಹಿಸಲು ಆಗಲಿಲ್ಲ · ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
};

const hi: Catalogue = {
  appTitle: "सहायक",
  languageLabel: "भाषा",
  actionsHeading: "कार्रवाइयाँ",
  statusHeading: "रिपोर्ट की स्थिति",
  sendReport: "रिपोर्ट भेजें",
  addPhoto: "फ़ोटो जोड़ें",
  cancel: "रद्द करें",
  removePhoto: "फ़ोटो हटाएँ",
  notAvailable: "उपलब्ध नहीं",
  savedOnPhone: "फ़ोन में सहेजा गया",
  sendingProgress: "{total} में से {current} भेजी जा रही हैं",
  sent: "भेज दिया गया",
  couldntSend: "भेज नहीं सके · फिर कोशिश करें",
};

export const CATALOGUES: Record<Language, Catalogue> = { en, kn, hi };
