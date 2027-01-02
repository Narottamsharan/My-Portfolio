const SIGNS: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

/** Makes a text safe to put between tags or inside a "quoted" attribute. */
export const escape = (text: string) => text.replace(/[&<>"]/g, (sign) => SIGNS[sign]);
