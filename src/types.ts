export type ConsentCategory =
  | "necessary"
  | "analytics"
  | "marketing"
  | "functional";

export type ConsentPreferences = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
};

export const CONSENT_CATEGORIES: {
  key: ConsentCategory;
  label: string;
  description: string;
  locked: boolean;
}[] = [
  {
    key: "necessary",
    label: "Strictly Necessary",
    description:
      "Essential for the website to function. Includes bot protection.",
    locked: true,
  },
  {
    key: "analytics",
    label: "Analytics",
    description:
      "Help us understand how visitors interact with our website.",
    locked: false,
  },
  {
    key: "marketing",
    label: "Marketing",
    description: "Used to deliver relevant advertisements.",
    locked: false,
  },
  {
    key: "functional",
    label: "Functional",
    description:
      "Enable enhanced functionality and personalization.",
    locked: false,
  },
];

export const ALL_GRANTED: ConsentPreferences = {
  necessary: true,
  analytics: true,
  marketing: true,
  functional: true,
};

export const ALL_DENIED: ConsentPreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
};
