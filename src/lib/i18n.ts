import messages from "@/locales/en.json";

type Paths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Paths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type MessageKey = Paths<typeof messages>;
type Values = Record<string, string | number | null | undefined>;

/** All text on screen comes from the locale file through this. */
export function t(key: MessageKey, values: Values = {}): string {
  const found = key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], messages);
  return typeof found === "string" ? found.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? "")) : key;
}

type PluralKey = MessageKey extends infer K ? (K extends `${infer Base}.other` ? Base : never) : never;

export const tn = (key: PluralKey, count: number) =>
  t(`${key}.${count === 1 ? "one" : "other"}` as MessageKey, { count });

export const locale = messages.meta.locale;

/** Message for a server error code. */
export const errorText = (error: unknown) =>
  t(`errors.${(error as { code?: string })?.code ?? "unknown"}` as MessageKey);
