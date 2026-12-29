// 1 pc, 5 pcs, 12,840 pcs. Empty when there is no number.
export const count = (n, word) => (n == null ? '' : `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`);

// Puts text together and leaves out what is missing.
export const join = (parts, between = ' · ') => parts.filter(Boolean).join(between);

// '(033) 000-0000 loc. 2045 / 0900 000 0000' -> '0330000000'. Only the first number, because a phone dials
// everything it gets, and turns letters into digits.
export const dialable = (phone) => (phone ?? '').split(/[/,;a-z]/i)[0].replace(/[^\d+]/g, '');
