/** Line icons, 1.75px stroke, drawn on a 20px grid. Decorative unless given a label. */
const base = { width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
type P = { className?: string };

export const IconRooms = ({ className }: P) => <svg {...base} className={className}><rect x="3" y="3" width="6" height="6" rx="1.5" /><rect x="11" y="3" width="6" height="6" rx="1.5" /><rect x="3" y="11" width="6" height="6" rx="1.5" /><rect x="11" y="11" width="6" height="6" rx="1.5" /></svg>;
export const IconGlobe = ({ className }: P) => <svg {...base} className={className}><circle cx="10" cy="10" r="7" /><path d="M3 10h14M10 3c2 2.2 2.8 4.5 2.8 7S12 14.8 10 17c-2-2.2-2.8-4.5-2.8-7S8 5.2 10 3z" /></svg>;
export const IconTicket = ({ className }: P) => <svg {...base} className={className}><path d="M3 7.5V5.5A1.5 1.5 0 0 1 4.5 4h11A1.5 1.5 0 0 1 17 5.5v2a2.5 2.5 0 0 0 0 5v2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-2a2.5 2.5 0 0 0 0-5z" /><path d="M12 4v12" strokeDasharray="1.5 2" /></svg>;
export const IconPlus = ({ className }: P) => <svg {...base} className={className}><path d="M10 4v12M4 10h12" /></svg>;
export const IconUser = ({ className }: P) => <svg {...base} className={className}><circle cx="10" cy="7" r="3" /><path d="M4 17c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5" /></svg>;
export const IconLogout = ({ className }: P) => <svg {...base} className={className}><path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12 6.5 15.5 10 12 13.5M15.5 10H8" /></svg>;
export const IconMenu = ({ className }: P) => <svg {...base} className={className}><path d="M3.5 6h13M3.5 10h13M3.5 14h13" /></svg>;
export const IconClose = ({ className }: P) => <svg {...base} className={className}><path d="M5 5l10 10M15 5 5 15" /></svg>;
export const IconArrow = ({ className }: P) => <svg {...base} className={className}><path d="M4 10h12M11 5l5 5-5 5" /></svg>;
export const IconBack = ({ className }: P) => <svg {...base} className={className}><path d="M16 10H4M9 5l-5 5 5 5" /></svg>;
