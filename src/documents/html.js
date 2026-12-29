import qrcode from 'qrcode-generator';

// Text from people goes through this, so a name can never become part of the page's code.
export const safe = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const image = (value) => (/^data:image\/[\w+.-]+;base64,[\w+/=]+$/.test(value ?? '') ? value : null);

export function qr(text, cellSize = 3) {
  const code = qrcode(0, 'M'); // 0 = pick the smallest size that fits
  code.addData(text);
  code.make();
  return code.createSvgTag({ cellSize, margin: 0 });
}
