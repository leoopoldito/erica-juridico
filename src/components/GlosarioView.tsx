import React, { useMemo, useState } from 'react';
import { Search, BookOpen, Scale } from 'lucide-react';
import articulosData from '../data/articulosRectores.json';
import variablesData from '../data/variablesCatalogo.json';

type SeccionGlosario = 'articulos' | 'supletoriedad' | 'fuentes' | 'variables';

export const GlosarioView: React.FC = () => {
  const [busqueda, setBusqueda] = useState('');
  const [seccion, setSeccion] = useState<SeccionGlosario>('articulos');

  const q = busqueda.trim().toLowerCase();

  const constitucionales = useMemo(
    () =>
      articulosData.constitucionales.filter(
        (a) =>
          !q ||
          a.articulos.toLowerCase().includes(q) ||
          a.funcionRectora.toLowerCase().includes(q)
      ),
    [q]
  );

  const sustantivos = useMemo(
    () =>
      articulosData.sustantivosYAdjetivos.filter(
        (a) =>
          !q ||
          a.ordenamiento.toLowerCase().includes(q) ||
          a.articulos.toLowerCase().includes(q) ||
          a.funcionRectora.toLowerCase().includes(q)
      ),
    [q]
  );

  const todasVariables = useMemo(
    () =>
      [...variablesData.teoriaDelito, ...variablesData.procesales].filter(
        (v) =>
          !q ||
          v.codigo.toLowerCase().includes(q) ||
          v.nombre.toLowerCase().includes(q) ||
          v.explicacion.toLowerCase().includes(q)
      ),
    [q]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-navy dark:text-ivory flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-gold" />
              Glosario Jurídico y Artículos Rectores
            </h2>
            <p className="text-xs text-obsidian/70 dark:text-ivory/70">
              Consulta rápida del marco constitucional, códigos, supletoriedad (Cap. 4), fuentes (Cap. 5) y catálogo V/VP.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-obsidian/50 dark:text-ivory/50" />
            <input
              type="search"
              placeholder="Buscar artículo, variable o tema..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-navy/20 dark:border-ivory/20 bg-ivory/60 dark:bg-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['articulos', 'Artículos Rectores (Cap. 3 y 7)'],
              ['supletoriedad', 'Leyes Especiales y Supletoriedad (Cap. 4)'],
              ['fuentes', 'Fuentes del Derecho Penal (Cap. 5)'],
              ['variables', 'Catálogo V-01..V-20 y VP-01..VP-24'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSeccion(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                seccion === id
                  ? 'bg-navy text-ivory border-navy dark:bg-gold dark:text-obsidian dark:border-gold'
                  : 'bg-ivory/60 dark:bg-[#1A1A1A] border-navy/15 dark:border-ivory/15 hover:border-gold'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {seccion === 'articulos' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-navy dark:text-ivory">
              Fundamento Constitucional (CPEUM)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-navy text-ivory text-left">
                    <th className="p-2.5 rounded-tl-lg w-32">Artículo</th>
                    <th className="p-2.5 rounded-tr-lg">Contenido y Función Rectora</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10 dark:divide-ivory/10">
                  {constitucionales.map((item, i) => (
                    <tr key={i} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                      <td className="p-2.5 font-bold text-navy dark:text-gold-light">{item.articulos}</td>
                      <td className="p-2.5 leading-relaxed">{item.funcionRectora}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-navy dark:text-ivory">
              Legislación Sustantiva y Adjetiva Rectora (CPF y CNPP)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-navy text-ivory text-left">
                    <th className="p-2.5 rounded-tl-lg w-44">Ordenamiento</th>
                    <th className="p-2.5 w-28">Artículo(s)</th>
                    <th className="p-2.5 rounded-tr-lg">Función Rectora</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10 dark:divide-ivory/10">
                  {sustantivos.map((item, i) => (
                    <tr key={i} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                      <td className="p-2.5 font-semibold">{item.ordenamiento}</td>
                      <td className="p-2.5 font-bold text-navy dark:text-gold-light">{item.articulos}</td>
                      <td className="p-2.5 leading-relaxed">{item.funcionRectora}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {seccion === 'supletoriedad' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {articulosData.reglasSupletoriedad.map((regla, i) => (
              <div
                key={i}
                className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-5 shadow-sm space-y-1.5"
              >
                <div className="font-serif font-bold text-sm text-navy dark:text-gold-light">
                  {regla.titulo}
                </div>
                <p className="text-xs leading-relaxed text-obsidian/85 dark:text-ivory/85">
                  {regla.descripcion}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-5 shadow-sm space-y-3">
            <h3 className="font-serif font-bold text-base text-navy dark:text-ivory">
              Leyes Especiales Federales Relevantes (Sec. 3.3)
            </h3>
            <div className="space-y-2.5">
              {articulosData.leyesEspeciales.map((ley) => (
                <div
                  key={ley.id}
                  className="p-3.5 rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory/60 dark:bg-[#1A1A1A] text-xs space-y-1"
                >
                  <div className="font-bold text-navy dark:text-gold-light">{ley.nombre}</div>
                  <div><strong>Ámbito:</strong> {ley.ambito}</div>
                  <div className="text-obsidian/75 dark:text-ivory/75"><strong>Supletoriedad:</strong> {ley.supletoriedad}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {seccion === 'fuentes' && (
        <div className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-5 shadow-sm space-y-3">
          <h3 className="font-serif font-bold text-base text-navy dark:text-ivory flex items-center gap-2">
            <Scale className="w-4 h-4 text-gold" /> Jerarquía de Fuentes del Derecho Penal (Capítulo 5)
          </h3>
          <div className="space-y-2.5">
            {articulosData.fuentesDerechoPenal.map((f, i) => (
              <div
                key={i}
                className="p-3.5 rounded-lg border border-navy/10 dark:border-ivory/10 bg-ivory/60 dark:bg-[#1A1A1A] text-xs space-y-1"
              >
                <div className="font-bold text-navy dark:text-gold-light">{f.fuente}</div>
                <p className="leading-relaxed">{f.funcion}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {seccion === 'variables' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {todasVariables.map((v) => (
            <div
              key={v.codigo}
              className="rounded-xl border border-navy/15 dark:border-ivory/15 bg-white dark:bg-[#222222] p-4 shadow-sm text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold px-2 py-0.5 rounded bg-navy text-ivory dark:bg-gold dark:text-obsidian">
                  {v.codigo}
                </span>
                <span className="text-[11px] text-obsidian/60 dark:text-ivory/60">{v.etapa}</span>
              </div>
              <div className="font-bold text-sm text-navy dark:text-ivory">{v.nombre}</div>
              <p className="text-obsidian/80 dark:text-ivory/80 leading-relaxed">{v.explicacion}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
