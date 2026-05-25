/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, FolderOpen, Calendar, MapPin, Trash2, SlidersHorizontal, User, RefreshCw, FileText } from 'lucide-react';
import { SavedRecord } from '../types';

interface HistoryListProps {
  records: SavedRecord[];
  onLoadRecord: (record: SavedRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

export default function HistoryList({
  records,
  onLoadRecord,
  onDeleteRecord,
  onClearAll
}: HistoryListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRecords = records.filter((rec) => {
    const term = searchTerm.toLowerCase();
    return (
      rec.personal.fullName.toLowerCase().includes(term) ||
      rec.personal.cpf.includes(term) ||
      rec.address.cep.includes(term) ||
      rec.address.city.toLowerCase().includes(term) ||
      (rec.config.purpose && rec.config.purpose.toLowerCase().includes(term))
    );
  });

  const formatDate = (isoString: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 flex flex-col h-full" id="history-panel">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-indigo-500" />
            Histórico de Cadastros
          </h2>
          <p className="text-xs text-slate-500 mt-1">Carregue ou gerencie registros gerados anteriormente.</p>
        </div>
        {records.length > 0 && (
          <button
            onClick={onClearAll}
            className="px-3 py-1.5 border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
            id="btn-clear-all"
          >
            Limpar Todo Histórico
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm outline-none transition-all"
          placeholder="Buscar por nome, CPF, cidade ou CEP..."
        />
      </div>

      {/* List Container */}
      <div className="flex-1 overflow-y-auto pr-1">
        {records.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4 border border-slate-100">
              <FolderOpen className="w-6 h-6 text-slate-400" />
            </div>
            <h4 className="text-slate-700 font-bold text-sm">Nenhum registro ainda</h4>
            <p className="text-slate-400 text-xs mt-1 max-w-xs mx-auto">
              Quando você preencher dados e clicar em "Registrar no Histórico", eles aparecerão listados aqui de forma automática.
            </p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500 font-medium text-sm">Nenhum resultado para "{searchTerm}"</p>
            <p className="text-slate-400 text-xs mt-1">Verifique a grafia ou tente termos alternativos.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRecords.map((rec) => (
              <div
                key={rec.id}
                className="group border border-slate-100 hover:border-indigo-200/60 bg-white hover:bg-indigo-50/10 rounded-xl p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 max-w-md">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded bg-indigo-50 text-indigo-600">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-sm font-bold text-slate-800 truncate">
                      {rec.personal.fullName || 'Nome não preenchido'}
                    </h4>
                  </div>
                  
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      {formatDate(rec.timestamp)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {rec.address.city || 'Sem Cidade'}/{rec.address.state || 'UF'} (CEP {rec.address.cep || 'S/C'})
                    </span>
                  </div>

                  {rec.config.purpose && (
                    <p className="text-xs text-slate-600 truncate bg-slate-50 px-2 py-1 rounded inline-block max-w-full">
                      <span className="font-semibold text-slate-500">Finalidade:</span> {rec.config.purpose}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 justify-end">
                  <button
                    onClick={() => onLoadRecord(rec)}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 border border-slate-200 hover:border-indigo-150 text-xs font-semibold rounded-xl transition-all flex items-center gap-1 hover:shadow-sm cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Carregar Dados
                  </button>
                  <button
                    onClick={() => onDeleteRecord(rec.id)}
                    className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all border border-transparent hover:border-rose-100 cursor-pointer"
                    title="Excluir Registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
