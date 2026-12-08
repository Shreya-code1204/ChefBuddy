import React from 'react';

interface IconProps {
  className?: string;
}

/** Warm illustrated Chef Hat matching the brand reference */
export const ChefHatIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M9.5 21.5V26.5C9.5 27.3 10.2 28 11 28H21C21.8 28 22.5 27.3 22.5 26.5V21.5"
      fill="#F5E6D3"
      stroke="#33251D"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.5 24H22.5"
      stroke="#D8BFA3"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M8.5 21.5C5.5 21.2 3.5 18.7 3.5 15.8C3.5 13 5.6 10.7 8.3 10.4C9.2 6.8 12.3 4.5 16 4.5C19.7 4.5 22.8 6.8 23.7 10.4C26.4 10.7 28.5 13 28.5 15.8C28.5 18.7 26.5 21.2 23.5 21.5H8.5Z"
      fill="#FFF6E9"
      stroke="#33251D"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.5 14.5C12.5 16.5 12.8 18.5 13 20.5M19.5 14.5C19.5 16.5 19.2 18.5 19 20.5"
      stroke="#E2CCB2"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

/** Warm layered Flame icon for Dashboard */
export const FlameIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16.5 3.5C16.5 3.5 24.5 9.8 24.5 17.5C24.5 23.2 20.7 28 16 28C10.8 28 7.5 23.8 7.5 18.2C7.5 14.5 9.5 11.4 11.2 9.8C11.2 9.8 11.3 13 13 14C13 9.5 16.5 3.5 16.5 3.5Z"
      fill="#F97316"
      stroke="#33251D"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.2 14.5C16.2 14.5 20.5 17.8 20.5 21.5C20.5 24.5 18.5 26.8 16 26.8C13.5 26.8 11.5 24.6 11.5 21.8C11.5 19.2 13.8 16.5 16.2 14.5Z"
      fill="#FBBF24"
    />
  </svg>
);

/** Faceted cool steel-blue 8-point star for AI Planner */
export const StarPlannerIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 3L19 12.2L28.5 15.5L19 18.8L16 28.5L13 18.8L3.5 15.5L13 12.2L16 3Z"
      fill="#93B4D4"
      stroke="#33251D"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M16 3L16 15.5L28.5 15.5M16 15.5L16 28.5M16 15.5L3.5 15.5"
      stroke="#33251D"
      strokeWidth="1.1"
      strokeOpacity="0.45"
    />
    <path d="M16 3L19 12.2L16 15.5V3Z" fill="#DBEAFE" />
    <path d="M16 15.5L13 18.8L16 28.5V15.5Z" fill="#6488AC" />
    <path
      d="M23.5 6.5L24.3 8.7L26.5 9.5L24.3 10.3L23.5 12.5L22.7 10.3L20.5 9.5L22.7 8.7L23.5 6.5Z"
      fill="#DBEAFE"
      stroke="#33251D"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Antique gold/cream Compass icon for Recipe Overview */
export const CompassIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <circle cx="16" cy="5.5" r="2" stroke="#33251D" strokeWidth="1.6" fill="#E9C46A" />
    <circle cx="16" cy="18" r="10.5" fill="#E9C46A" stroke="#33251D" strokeWidth="1.75" />
    <circle cx="16" cy="18" r="7.5" fill="#FFF8E8" stroke="#33251D" strokeWidth="1.25" />
    <path
      d="M16 12.2L17.8 16.2L21.8 18L17.8 19.8L16 23.8L14.2 19.8L10.2 18L14.2 16.2L16 12.2Z"
      fill="#D97706"
      stroke="#33251D"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Coral-red illustrated Heart icon for Saved Recipes */
export const HeartIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = 'w-5 h-5',
  filled = true,
}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 27.2C16 27.2 4.5 20 4.5 11.8C4.5 7.9 7.5 5 11.2 5C13.4 5 15.1 6.1 16 7.6C16.9 6.1 18.6 5 20.8 5C24.5 5 27.5 7.9 27.5 11.8C27.5 20 16 27.2 16 27.2Z"
      fill={filled ? '#F85A5A' : '#FFF6F6'}
      stroke="#33251D"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {filled && (
      <path
        d="M9.5 10C9.8 8.7 10.9 7.8 12.2 7.8"
        stroke="#FCA5A5"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    )}
  </svg>
);

/** Leather-brown Cooking Dictionary book icon */
export const BookIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M7 5.5C7 4.4 7.9 3.5 9 3.5H24.5V24.5H9C7.9 24.5 7 25.4 7 26.5V5.5Z"
      fill="#7C4A2D"
      stroke="#33251D"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M7 26.5C7 25.4 7.9 24.5 9 24.5H24.5V28H9C7.9 28 7 27.3 7 26.5Z"
      fill="#FFF5E1"
      stroke="#33251D"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M16 9.5L17.1 12.2L20 12.4L17.8 14.3L18.5 17.1L16 15.6L13.5 17.1L14.2 14.3L12 12.4L14.9 12.2L16 9.5Z"
      fill="#E9C46A"
      stroke="#33251D"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
  </svg>
);

/** Warm brass/gold Gear icon for Kitchen Settings */
export const GearIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M13.6 3.5H18.4L19.2 6.8C20 7.1 20.8 7.5 21.5 8L24.6 6.7L27.5 10.6L25.2 13.1C25.4 14 25.5 15 25.5 16C25.5 17 25.4 18 25.2 18.9L27.5 21.4L24.6 25.3L21.5 24C20.8 24.5 20 24.9 19.2 25.2L18.4 28.5H13.6L12.8 25.2C12 24.9 11.2 24.5 10.5 24L7.4 25.3L4.5 21.4L6.8 18.9C6.6 18 6.5 17 6.5 16C6.5 15 6.6 14 6.8 13.1L4.5 10.6L7.4 6.7L10.5 8C11.2 7.5 12 7.1 12.8 6.8L13.6 3.5Z"
      fill="#D4A853"
      stroke="#33251D"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="16" r="4.2" fill="#FFF8E8" stroke="#33251D" strokeWidth="1.65" />
  </svg>
);

/** Warm envelope icon for email inputs */
export const MailIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="2.5" y="4.5" width="19" height="15" rx="3" fill="#FFF5E6" stroke="#33251D" strokeWidth="1.6" />
    <path
      d="M3.5 6.5L12 13L20.5 6.5"
      stroke="#D97706"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Warm brass padlock icon for password inputs */
export const LockIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M7.5 10.5V7.5C7.5 5 9.5 3 12 3C14.5 3 16.5 5 16.5 7.5V10.5"
      stroke="#33251D"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" fill="#F2C97D" stroke="#33251D" strokeWidth="1.6" />
    <circle cx="12" cy="15.75" r="1.4" fill="#33251D" />
  </svg>
);

/** Warm user portrait icon */
export const UserIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="8" r="4" fill="#FED7AA" stroke="#33251D" strokeWidth="1.6" />
    <path
      d="M4.5 20C4.5 16.4 7.8 14 12 14C16.2 14 19.5 16.4 19.5 20"
      fill="#FDBA74"
      stroke="#33251D"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

/** Warm group icon */
export const UsersIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="9.5" cy="8" r="3.4" fill="#FED7AA" stroke="#33251D" strokeWidth="1.55" />
    <circle cx="16.5" cy="9" r="2.6" fill="#FDE68A" stroke="#33251D" strokeWidth="1.5" />
    <path
      d="M3 20C3 16.8 5.9 14.5 9.5 14.5C13.1 14.5 16 16.8 16 20"
      fill="#FDBA74"
      stroke="#33251D"
      strokeWidth="1.55"
      strokeLinecap="round"
    />
    <path
      d="M15.5 14.8C18.5 15 21 16.9 21 20"
      stroke="#33251D"
      strokeWidth="1.55"
      strokeLinecap="round"
    />
  </svg>
);

/** Warm magnifying glass icon */
export const SearchIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" fill="#EFF6FF" stroke="#33251D" strokeWidth="1.65" />
    <path d="M15.5 15.5L20.5 20.5" stroke="#9D4300" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

/** Warm kitchen timer / clock icon */
export const ClockIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12.5" r="8.5" fill="#FFF7ED" stroke="#33251D" strokeWidth="1.6" />
    <path d="M12 7.5V12.5L15.5 14.5" stroke="#EA580C" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 2.5H14" stroke="#33251D" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** Warm calendar icon */
export const CalendarIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="4.5" width="18" height="16.5" rx="3" fill="#FFFDF9" stroke="#33251D" strokeWidth="1.6" />
    <path d="M3 9.5H21" stroke="#33251D" strokeWidth="1.5" />
    <path d="M3 7.5C3 5.8 4.3 4.5 6 4.5H18C19.7 4.5 21 5.8 21 7.5V9.5H3V7.5Z" fill="#FB923C" stroke="#33251D" strokeWidth="1.5" />
    <path d="M8 2.5V5.5M16 2.5V5.5" stroke="#33251D" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

/** Warm shield check icon */
export const ShieldIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.5L20 5.8V11.8C20 16.6 16.6 20.4 12 21.8C7.4 20.4 4 16.6 4 11.8V5.8L12 2.5Z"
      fill="#DCFCE7"
      stroke="#33251D"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M8.8 12.2L11 14.4L15.4 9.8" stroke="#16A34A" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Warm panic octagon alert icon */
export const AlertIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M8.2 2.5H15.8L21.5 8.2V15.8L15.8 21.5H8.2L2.5 15.8V8.2L8.2 2.5Z"
      fill="#EF4444"
      stroke="#33251D"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M12 7.5V13" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="16.5" r="1.1" fill="#FFFFFF" />
  </svg>
);

/** Warm lightbulb tip icon */
export const LightbulbIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M9 17.5H15M9.8 20.5H14.2M12 3C8.7 3 6 5.6 6 8.9C6 11.2 7.3 13.2 9.2 14.2L9.5 17.5H14.5L14.8 14.2C16.7 13.2 18 11.2 18 8.9C18 5.6 15.3 3 12 3Z"
      fill="#FEF08A"
      stroke="#33251D"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Warm utensils icon */
export const UtensilsIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6.5 3V10.5C6.5 12 7.7 13.2 9.2 13.2V21M9.2 3V9M11.8 3V10.5C11.8 12 10.6 13.2 9.2 13.2"
      stroke="#33251D"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <path
      d="M16.5 3C16.5 3 19.5 6 19.5 11.5C19.5 13 18.2 14 16.5 14V21"
      fill="#E2E8F0"
      stroke="#33251D"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Warm gold coin icon */
export const DollarIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="#FDE68A" stroke="#33251D" strokeWidth="1.6" />
    <path
      d="M12 6.5V17.5M14.5 9C14.5 7.9 13.4 7.5 12 7.5C10.5 7.5 9.5 8.2 9.5 9.2C9.5 11.8 14.5 11.2 14.5 14.2C14.5 15.4 13.4 16.2 12 16.2C10.5 16.2 9.5 15.5 9.5 14.5"
      stroke="#92400E"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

/** Warm check badge icon */
export const CheckBadgeIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="#BBF7D0" stroke="#33251D" strokeWidth="1.6" />
    <path d="M8.5 12.2L10.8 14.5L15.8 9.5" stroke="#15803D" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Warm recipe list icon */
export const ListIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="3.5" width="16" height="17" rx="3" fill="#FFF7ED" stroke="#33251D" strokeWidth="1.6" />
    <path d="M8 8.5H16M8 12.5H16M8 16.5H13" stroke="#9D4300" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
);

/** Warm award ribbon icon */
export const AwardIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M8.5 14L7 21L12 18.5L17 21L15.5 14" fill="#FB923C" stroke="#33251D" strokeWidth="1.55" strokeLinejoin="round" />
    <circle cx="12" cy="9.5" r="5.5" fill="#FDE68A" stroke="#33251D" strokeWidth="1.6" />
    <circle cx="12" cy="9.5" r="2.2" fill="#F59E0B" />
  </svg>
);
