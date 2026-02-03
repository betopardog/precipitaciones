"use client";

import { useState } from "react";

type Props = {
  imageUrl: string;
};

export function ImageModal({ imageUrl }: Props) {
  const [open, setOpen] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [cacheBust, setCacheBust] = useState(0);
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setLoadError(false);
          setLoaded(false);
          setCacheBust(Date.now());
          setOpen(true);
        }}
        className="rounded-lg bg-indigo-100 px-3 py-2 text-base font-bold text-indigo-700 shadow-sm hover:bg-indigo-200 hover:shadow-md focus:outline-none"
        title="Ver imagen"
      >
        👁
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4">
          <div className="max-h-[90vh] max-w-4xl overflow-auto rounded-lg border border-slate-200 bg-white p-4 shadow-xl">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cerrar
              </button>
            </div>
            {loadError && !loaded ? (
              <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
                No se pudo cargar la imagen. Intenta descargarla o abrirla en
                una pestaña nueva.
              </div>
            ) : null}
            <img
              src={`${imageUrl}${imageUrl.includes("?") ? "&" : "?"}ts=${cacheBust}`}
              alt="Gráfica de precipitación"
              onLoad={() => setLoaded(true)}
              onError={() => {
                setLoaded(false);
                setLoadError(true);
              }}
              className="mt-3 max-h-[75vh] w-full object-contain"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
