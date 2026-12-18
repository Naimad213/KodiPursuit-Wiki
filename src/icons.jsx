const Icon = ({ children, size = 20 }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const SearchIcon = () => <Icon size={18}><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4 4" /></Icon>;
export const MenuIcon = () => <Icon><path d="M4 7h16M4 12h16M4 17h16" /></Icon>;
export const CloseIcon = () => <Icon><path d="m6 6 12 12M18 6 6 18" /></Icon>;
export const SunIcon = () => <Icon size={18}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" /></Icon>;
export const MoonIcon = () => <Icon size={18}><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></Icon>;
export const CheckIcon = ({ size = 20 }) => <Icon size={size}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;
export const PrevIcon = () => <Icon><path d="m14.5 5.5-6.5 6.5 6.5 6.5" /></Icon>;
export const NextIcon = () => <Icon><path d="m9.5 5.5 6.5 6.5-6.5 6.5" /></Icon>;
export const PlayIcon = () => <Icon size={18}><path d="M7 5v14l12-7Z" /></Icon>;
export const PauseIcon = () => <Icon size={18}><path d="M8 5v14M16 5v14" /></Icon>;
