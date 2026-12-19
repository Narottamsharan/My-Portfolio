import type { ReactNode } from 'react';

const Icon = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;

export const Envelope = () => <Icon><path d="M3.5 6h17v12h-17zM4 6.8l8 6.4 8-6.4" /></Icon>;
export const Play = () => <Icon><path d="M7 4.5L19 12L7 19.5Z" /></Icon>;
export const Arrow = () => <Icon><path d="M5 12H19M13 6L19 12L13 18" /></Icon>;
export const Close = () => <Icon><path d="M5 5l14 14M19 5 5 19" /></Icon>;
export const Skip = () => <Icon><path d="M5 5L14 12L5 19ZM18 5V19" /></Icon>;
export const HalfMoon = () => <Icon><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" /></Icon>;

const Line = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const rays = Array.from({ length: 11 }, (_, i) => {
  const angle = (i / 11) * Math.PI * 2 - 1.4;
  const length = [10, 8.6, 9.6, 8.9][i % 4];
  const at = (r: number) => `${(12 + Math.cos(angle) * r).toFixed(1)} ${(12 + Math.sin(angle) * r).toFixed(1)}`;
  return `M${at(2.4)}L${at(length)}`;
}).join('');

// One quiet set of signs for the tools: letters for the Adobe apps, a drawn sign for the rest.
// A tool without a sign gets its first two letters.
const SIGNS: Record<string, ReactNode> = {
  'After Effects': 'Ae',
  'DaVinci Resolve': <Line><circle cx="12" cy="8.1" r="4.9" /><circle cx="8" cy="15" r="4.9" /><circle cx="16" cy="15" r="4.9" /></Line>,
  'Gemini Veo': <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5C12.8 8 16 11.2 22.5 12C16 12.8 12.8 16 12 22.5C11.2 16 8 12.8 1.5 12C8 11.2 11.2 8 12 1.5Z" /></svg>,
  Claude: <Line><path d={rays} /></Line>,
  Blender: <Line><path d="M12 2.8L20 7.4V16.6L12 21.2L4 16.6V7.4Z" /><path d="M4 7.4L12 12L20 7.4M12 12V21.2" /></Line>,
  CapCut: <Line><circle cx="6" cy="6" r="2.9" /><circle cx="6" cy="18" r="2.9" /><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12" /></Line>,
};
export const ToolSign = ({ name }: { name: string }) => <span aria-hidden="true">{SIGNS[name] ?? name.slice(0, 2)}</span>;
