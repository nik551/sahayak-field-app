export type MessageValues = Record<string, string | number>;

/** Fill {name} placeholders. A placeholder with no value is left visible, so a missing value is easy to spot. */
export function interpolate(template: string, values: MessageValues = {}): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    const value = values[name];
    return value === undefined ? placeholder : String(value);
  });
}
