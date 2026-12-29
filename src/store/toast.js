import { create } from 'zustand';

let timer;

export const useToast = create(() => ({ text: '' }));

// A short message at the bottom of the screen that goes away by itself.
export function toast(text) {
  clearTimeout(timer);
  useToast.setState({ text });
  timer = setTimeout(() => useToast.setState({ text: '' }), 3000);
}
