import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import variablesData from '../data/variablesCatalogo.json';

const ALL_VARIABLES = [...variablesData.teoriaDelito, ...variablesData.procesales];
const VAR_MAP = Object.fromEntries(ALL_VARIABLES.map((v) => [v.codigo, v]));

interface TooltipInfoProps {
  codigo: string;
}

export const TooltipInfo: React.FC<TooltipInfoProps> = ({ codigo }) => {
  const [open, setOpen] = useState(false);
  const info = VAR_MAP[codigo];
  if (!info) return null;

  return (
    <span className="relative inline-flex items-center ml-1.5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-label={`Explicación jurídica de ${codigo}`}
        className="text-navy/60 hover:text-gold dark:text-ivory/60 dark:hover:text-gold-light transition-colors focus:outline-none"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
      {open && (
        <div
          role="tooltip"
          className="absolute left-0 bottom-full mb-2 z-30 w-72 sm:w-80 p-3 rounded-lg border border-gold/40 bg-white dark:bg-[#242424] text-xs text-obsidian dark:text-ivory shadow-lg"
        >
          <div className="font-semibold text-navy dark:text-gold-light mb-1">
            {info.codigo} · {info.nombre}
          </div>
          <p className="leading-relaxed opacity-90">{info.explicacion}</p>
        </div>
      )}
    </span>
  );
};
