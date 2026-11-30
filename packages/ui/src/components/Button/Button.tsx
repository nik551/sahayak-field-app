import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Primary (saffron) is for the one action a view exists for: at most one per view. */
  variant?: ButtonVariant;
  /** md = 32px (console), lg = 48px touch target with a 17px label (field app). */
  size?: ButtonSize;
  /** Keyboard shortcut shown in a key cap, e.g. "J". Also exposed as aria-keyshortcuts. */
  kbd?: string;
  /** Children may include a 16px `<svg className="sh-ic">` icon before or after the label. */
  children: ReactNode;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: "sh-btn-primary",
  secondary: "",
  ghost: "sh-btn-ghost",
  danger: "sh-btn-danger",
};

// forwardRef lets callers move focus to the button (e.g. after closing a sheet) in React 18.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary",
    size = "md",
    kbd,
    className,
    type = "button", // a <button> inside a <form> defaults to "submit", which is rarely what we want
    children,
    ...rest
  },
  ref,
) {
  const classes = ["sh-btn", VARIANT_CLASS[variant], size === "lg" ? "sh-btn-lg" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <button ref={ref} type={type} className={classes} aria-keyshortcuts={kbd} {...rest}>
      {children}
      {/* aria-hidden: the key cap is decoration; the shortcut is announced via aria-keyshortcuts instead of
          polluting the button's accessible name ("Next J"). */}
      {kbd ? (
        <kbd className="sh-kbd" aria-hidden="true">
          {kbd}
        </kbd>
      ) : null}
    </button>
  );
});
