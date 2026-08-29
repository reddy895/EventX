import React from 'react';

export const Badge = ({ children, variant = 'default', size = 'md', className = '' }) => {
  const variantStyles = {
    default: 'bg-white text-[#686868] border-[#EDE4DE]',
    brand: 'bg-[#FFF0EA] text-[#E85D48] border-[#FFD2C5]',
    peach: 'bg-[#FFF1E8] text-[#E85D48] border-[#FFD1B8]',
    ops: 'bg-[#FFF0EA] text-[#E85D48] border-[#FFD2C5]',
    lime: 'bg-[#FFF0EA] text-[#E85D48] border-[#FFD2C5]',
    success: 'bg-[#EAF8F5] text-[#16A085] border-[#C4EFE7]',
    warning: 'bg-[#FFF7ED] text-[#D97706] border-[#FFEDD5]',
    danger: 'bg-[#FFF1EF] text-[#E45757] border-[#FECDD3]',
    dark: 'bg-[#171717] text-[#FFFFFF] border-[#171717]',
  };

  const sizeStyles = {
    xs: 'text-[10px] px-1.5 py-0.5 font-medium',
    sm: 'text-[11px] px-2 py-0.5 font-semibold',
    md: 'text-xs px-2.5 py-1 font-semibold',
    lg: 'text-sm px-3 py-1.5 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${variantStyles[variant] || variantStyles.default} ${sizeStyles[size] || sizeStyles.md} ${className}`}
    >
      {children}
    </span>
  );
};
