import React from 'react';
import { getTypeStyle } from '../lib/typeColors';

interface TypeSwatchProps {
  type: string;
  size?: 'sm' | 'md';
}

export const TypeSwatch: React.FC<TypeSwatchProps> = ({ type, size = 'md' }) => {
  const style = getTypeStyle(type);
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-medium whitespace-nowrap shrink-0 ${style.surfaceBg} ${style.border} ${style.text} ${pad}`}
    >
      <span
        className="inline-block w-2 h-2 rounded-[2px] shrink-0"
        style={{ backgroundColor: style.hex }}
        aria-hidden="true"
      />
      <span>{style.label}</span>
    </span>
  );
};
