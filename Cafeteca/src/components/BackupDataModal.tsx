import React, { useEffect, useState } from 'react';
import { X, Download, Upload, RotateCcw, Check, Copy } from 'lucide-react';
import { CoffeeStorage, mensajeDeError } from '../services/coffeeStorage';
import { fechaLocal } from '../services/fechas';
import { leerCopia } from '../services/validacion';
import { entregarCopia } from '../services/archivos';

interface BackupDataModalProps {
  isOpen: boolean;
  /** Lo que hay guardado ahora; null si no se puede leer */
  coffeeCount: number | null;
  brewCount: number | null;
  onClose: () => void;
  onDataChanged: () => void;
}

export const BackupDataModal: React.FC<BackupDataModalProps> = ({
  isOpen,
  coffeeCount,
  brewCount,
  onClose,
  onDataChanged,
}) => {
  const [importJson, setImportJson] = useState('');
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  // La copia se prepara al abrir: iOS solo deja compartir justo al pulsar el botón
  const [copia, setCopia] = useState<string | null>(null);
  const sinDatos = coffeeCount === null;

  useEffect(() => {
    setCopia(null);
    if (!isOpen) return;
    setMessage(null);
    if (sinDatos) return;
    let vigente = true;
    CoffeeStorage.exportData().then(
      (texto) => vigente && setCopia(texto),
      (error) => vigente && setMessage({ text: mensajeDeError(error), error: true }),
    );
    return () => {
      vigente = false;
    };
  }, [isOpen, sinDatos]);

  // Se vuelve a pedir cada vez: el dispositivo puede concederlo más adelante, según el uso
  const [protegido, setProtegido] = useState<boolean | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    navigator.storage?.persist?.().then(setProtegido, () => setProtegido(null));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleExport = async () => {
    if (!copia) return;
    const nombre = `cafelog_backup_${fechaLocal()}.json`;
    const resultado = await entregarCopia(copia, nombre);
    if (resultado === 'compartida') {
      setMessage({ text: 'Copia enviada. Comprueba que aparece donde la has guardado.' });
    } else if (resultado === 'descargada') {
      setMessage({ text: 'Descarga iniciada. Comprueba que el archivo está en Descargas.' });
    } else {
      setMessage({ text: 'No se ha guardado ninguna copia.', error: true });
    }
  };

  const handleCopyClipboard = async () => {
    if (!copia) return;
    try {
      await navigator.clipboard.writeText(copia);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      setMessage({ text: 'Datos copiados al portapapeles.' });
    } catch {
      setMessage({ text: 'No se han podido copiar los datos. Usa «Guardar copia».', error: true });
    }
  };

  const importar = async (texto: string) => {
    try {
      const datos = leerCopia(texto);
      const actuales = sinDatos
        ? 'todos los datos actuales'
        : `tus ${coffeeCount} cafés y ${brewCount} preparaciones actuales`;
      const seguro = window.confirm(
        `La copia tiene ${datos.coffees.length} cafés y ${datos.brews.length} preparaciones. Sustituirá ${actuales}. ¿Continuar?`,
      );
      if (!seguro) return;
      await CoffeeStorage.importData(datos);
      setImportJson('');
      setMessage({ text: '¡Datos importados correctamente!' });
      onDataChanged();
      setTimeout(onClose, 1200);
    } catch (error) {
      setMessage({ text: `${mensajeDeError(error)} Tus datos no han cambiado.`, error: true });
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const archivo = input.files?.[0];
    if (!archivo) return;
    const texto = await archivo.text().catch(() => null);
    input.value = ''; // permite volver a elegir el mismo archivo
    if (texto === null) setMessage({ text: 'No se ha podido leer el archivo.', error: true });
    else await importar(texto);
  };

  const handleResetDefaults = async () => {
    if (window.confirm('¿Deseas restaurar la base de datos con los cafés y recetas de muestra originales? Se sobreescribirán los datos locales.')) {
      try {
        await CoffeeStorage.resetToDefaults();
        onDataChanged();
        setMessage({ text: 'Se han restaurado los datos originales.' });
        setTimeout(onClose, 1000);
      } catch (error) {
        setMessage({ text: mensajeDeError(error), error: true });
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-md max-h-[92vh] flex flex-col bg-[#FBF9F5] rounded-t-3xl sm:rounded-3xl border border-[#E9E3D8] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-250">
        {/* iOS Drag Handle */}
        <div className="w-12 h-1.5 bg-[#D5C6B5] rounded-full mx-auto my-2.5 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E9E3D8] bg-white sticky top-0 z-10">
          <h2 className="text-base font-bold text-[#261710] tracking-tight">
            Gestión de Datos & Respaldo
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#F4ECE1] hover:bg-[#EBDDCF] active:scale-95 flex items-center justify-center text-[#261710]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-5 text-xs text-[#4D3E37]">
          {message && (
            <div
              className={`p-3 rounded-xl border text-xs font-medium ${
                message.error
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Export */}
          <div className="bg-white p-4 rounded-2xl border border-[#E9E3D8] space-y-2.5">
            <span className="font-bold text-xs uppercase tracking-wider text-[#7A6B63] block">
              Exportar Copia de Seguridad
            </span>
            <p className="text-[#7A6B63]">
              Guarda tus cafés, fotos y preparaciones en un archivo. En el iPhone, elige «Guardar en Archivos».
            </p>
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleExport}
                disabled={!copia}
                className="disabled:opacity-40 flex-1 h-9 rounded-xl bg-[#261710] text-[#FBF9F5] font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Download className="w-3.5 h-3.5 text-[#E6A868]" />
                <span>Guardar copia</span>
              </button>
              <button
                onClick={handleCopyClipboard}
                disabled={!copia}
                className="disabled:opacity-40 h-9 px-3 rounded-xl bg-[#F4ECE1] text-[#261710] font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#C57D3E]" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>

          {/* Import */}
          <div className="bg-white p-4 rounded-2xl border border-[#E9E3D8] space-y-2.5">
            <span className="font-bold text-xs uppercase tracking-wider text-[#7A6B63] block">
              Importar Copia de Seguridad
            </span>
            <p className="text-[#7A6B63]">
              Elige el archivo de una copia. Antes de sustituir nada, se revisa y te pide confirmación.
            </p>
            <label className="w-full h-9 rounded-xl bg-[#C57D3E] hover:bg-[#B36E32] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform">
              <Upload className="w-3.5 h-3.5" />
              <span>Elegir archivo</span>
              <input type="file" accept=".json,application/json" onChange={handleFile} className="sr-only" />
            </label>
            <p className="text-[#7A6B63]">O pega su contenido:</p>
            <textarea
              rows={3}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='{"coffees": [...], "brews": [...]}'
              className="w-full p-2.5 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] font-mono text-[10px] resize-none"
            />
            <button
              onClick={() => importar(importJson)}
              disabled={!importJson.trim()}
              className="w-full h-9 rounded-xl bg-[#F4ECE1] hover:bg-[#EBDDCF] disabled:opacity-40 text-[#261710] font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <span>Importar texto pegado</span>
            </button>
          </div>

          {protegido !== null && (
            <p className="text-[#7A6B63]">
              {protegido
                ? '✓ Almacenamiento persistente concedido: el dispositivo no borrará tus datos para liberar espacio.'
                : 'El dispositivo aún no ha concedido el almacenamiento persistente. Guarda copias con frecuencia.'}
            </p>
          )}

          {/* Reset Defaults */}
          <div className="pt-2 border-t border-[#E9E3D8] flex justify-between items-center">
            <span className="text-[11px] text-[#8A7970]">Restaurar datos iniciales:</span>
            <button
              onClick={handleResetDefaults}
              className="text-xs text-[#8A7970] hover:text-[#261710] font-semibold flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restaurar muestras</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
