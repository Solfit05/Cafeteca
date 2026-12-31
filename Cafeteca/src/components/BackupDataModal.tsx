import React, { useState } from 'react';
import { X, Download, Upload, RotateCcw, Check, Copy } from 'lucide-react';
import { CoffeeStorage } from '../services/coffeeStorage';

interface BackupDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged: () => void;
}

export const BackupDataModal: React.FC<BackupDataModalProps> = ({
  isOpen,
  onClose,
  onDataChanged,
}) => {
  const [importJson, setImportJson] = useState('');
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  if (!isOpen) return null;

  const handleExportDownload = () => {
    const data = CoffeeStorage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cafelog_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ text: 'Copia de seguridad descargada con éxito.' });
  };

  const handleCopyClipboard = () => {
    const data = CoffeeStorage.exportData();
    navigator.clipboard.writeText(data).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      setMessage({ text: 'Datos copiados al portapapeles.' });
    });
  };

  const handleImportSubmit = () => {
    if (!importJson.trim()) return;
    const ok = CoffeeStorage.importData(importJson);
    if (ok) {
      setMessage({ text: '¡Datos importados correctamente!' });
      setImportJson('');
      onDataChanged();
      setTimeout(onClose, 1200);
    } else {
      setMessage({ text: 'Error: El formato JSON no es válido.', error: true });
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('¿Deseas restaurar la base de datos con los cafés y recetas de muestra originales? Se sobreescribirán los datos locales.')) {
      CoffeeStorage.resetToDefaults();
      onDataChanged();
      setMessage({ text: 'Se han restaurado los datos originales.' });
      setTimeout(onClose, 1000);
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
              Descarga o copia tus cafés y preparaciones en un archivo JSON para tener siempre una copia segura.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleExportDownload}
                className="flex-1 h-9 rounded-xl bg-[#261710] text-[#FBF9F5] font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Download className="w-3.5 h-3.5 text-[#E6A868]" />
                <span>Descargar JSON</span>
              </button>
              <button
                onClick={handleCopyClipboard}
                className="h-9 px-3 rounded-xl bg-[#F4ECE1] text-[#261710] font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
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
              Pega aquí el contenido JSON de una copia previa para restaurarla en este dispositivo:
            </p>
            <textarea
              rows={3}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='{"coffees": [...], "brews": [...]}'
              className="w-full p-2.5 rounded-xl bg-[#FBF9F5] border border-[#D5C6B5] font-mono text-[10px] resize-none"
            />
            <button
              onClick={handleImportSubmit}
              disabled={!importJson.trim()}
              className="w-full h-9 rounded-xl bg-[#C57D3E] hover:bg-[#B36E32] disabled:opacity-40 text-white font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Importar y Restaurar</span>
            </button>
          </div>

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
