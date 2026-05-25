/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  User, Mail, Phone, Calendar, MapPin, Hash, Search, ArrowRight, 
  Map, Sparkles, FileSpreadsheet, Keyboard, ShieldCheck, PenTool, RotateCcw, Compass
} from 'lucide-react';
import { PersonalData, AddressData, DocumentConfig } from '../types';

interface DataCollectorFormProps {
  personal: PersonalData;
  address: AddressData;
  config: DocumentConfig;
  setPersonal: React.Dispatch<React.SetStateAction<PersonalData>>;
  setAddress: React.Dispatch<React.SetStateAction<AddressData>>;
  setConfig: React.Dispatch<React.SetStateAction<DocumentConfig>>;
  onSaveRecord: () => void;
}

export default function DataCollectorForm({
  personal,
  address,
  config,
  setPersonal,
  setAddress,
  setConfig,
  onSaveRecord
}: DataCollectorFormProps) {
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState('');
  const [activeTab, setActiveTab] = useState<'personal' | 'address' | 'settings'>('personal');
  const signatureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Auto-fill form helper
  const handleAutoFillDemo = () => {
    setPersonal({
      fullName: 'Antônio Carlos da Silva',
      cpf: '321.654.987-00',
      rg: '12.345.678-9',
      birthDate: '1985-11-23',
      phone: '(11) 98765-4321',
      email: 'antonio.silva@exemplo.com.br',
      nationality: 'Brasileiro',
      maritalStatus: 'Casado(a)',
      profession: 'Engenheiro de Software'
    });
    setAddress({
      cep: '01311-200',
      street: 'Avenida Paulista',
      number: '1200',
      complement: 'Apartamento 42B',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP'
    });
    setConfig({
      ...config,
      purpose: 'Abertura de Conta Bancária',
      declarationDate: new Date().toISOString().split('T')[0]
    });
  };

  // Cep lookup function using viaCEP
  const lookupCep = async (targetCep: string) => {
    const cleanCep = targetCep.replace(/\D/g, '');
    if (cleanCep.length !== 8) {
      setCepError('CEP deve ter 8 dígitos');
      return;
    }

    setCepLoading(true);
    setCepError('');

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        setCepError('CEP não encontrado.');
      } else {
        setAddress((prev) => ({
          ...prev,
          cep: targetCep,
          street: data.logradouro || '',
          neighborhood: data.bairro || '',
          city: data.localidade || '',
          state: data.uf || ''
        }));
      }
    } catch (err) {
      setCepError('Erro ao buscar o CEP online.');
    } finally {
      setCepLoading(false);
    }
  };

  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '');
    if (raw.length > 8) raw = raw.substring(0, 8);
    
    // Mask CEP
    let formatted = raw;
    if (raw.length > 5) {
      formatted = `${raw.substring(0, 5)}-${raw.substring(5)}`;
    }
    
    setAddress(prev => ({ ...prev, cep: formatted }));

    if (raw.length === 8) {
      lookupCep(formatted);
    }
  };

  // Drawing Pad management
  useEffect(() => {
    if (config.signatureType === 'drawn' && signatureCanvasRef.current) {
      const canvas = signatureCanvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#1e3a8a'; // Deep blue / navy official signature color
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // Re-render preserved signature if exists
        if (config.drawnSignatureData) {
          const img = new Image();
          img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
          };
          img.src = config.drawnSignatureData;
        } else {
          // Add watermarked sign guide
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
    }
  }, [config.signatureType, activeTab]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    // Save state
    const canvas = signatureCanvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL();
      setConfig(prev => ({ ...prev, drawnSignatureData: dataUrl }));
    }
  };

  const clearSignature = () => {
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setConfig(prev => ({ ...prev, drawnSignatureData: '' }));
  };

  // Format CPF as they type
  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '');
    if (raw.length > 11) raw = raw.substring(0, 11);
    
    let formatted = raw;
    if (raw.length > 9) {
      formatted = `${raw.substring(0, 3)}.${raw.substring(3, 6)}.${raw.substring(6, 9)}-${raw.substring(9)}`;
    } else if (raw.length > 6) {
      formatted = `${raw.substring(0, 3)}.${raw.substring(3, 6)}.${raw.substring(6)}`;
    } else if (raw.length > 3) {
      formatted = `${raw.substring(0, 3)}.${raw.substring(3)}`;
    }
    
    setPersonal(prev => ({ ...prev, cpf: formatted }));
  };

  // Format Phone as they type
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '');
    if (raw.length > 11) raw = raw.substring(0, 11);
    
    let formatted = raw;
    if (raw.length > 10) {
      formatted = `(${raw.substring(0, 2)}) ${raw.substring(2, 7)}-${raw.substring(7)}`;
    } else if (raw.length > 6) {
      formatted = `(${raw.substring(0, 2)}) ${raw.substring(2, 6)}-${raw.substring(6)}`;
    } else if (raw.length > 2) {
      formatted = `(${raw.substring(0, 2)}) ${raw.substring(2)}`;
    }
    
    setPersonal(prev => ({ ...prev, phone: formatted }));
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 flex flex-col h-full" id="data-collector">
      {/* Header Form */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            Dados da Declaração
          </h2>
          <p className="text-xs text-slate-500 mt-1">Preencha e valide as informações essenciais abaixo.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleAutoFillDemo}
            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-xl border border-indigo-100 transition-all flex items-center gap-1 cursor-pointer"
            id="btn-auto-fill"
          >
            <Compass className="w-3.5 h-3.5" />
            Preencher de Teste
          </button>
        </div>
      </div>

      {/* Navigation tabs within form */}
      <div className="flex border-b border-slate-100 my-4 gap-1">
        <button
          onClick={() => setActiveTab('personal')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all border-b-2 cursor-pointer ${
            activeTab === 'personal'
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-personal"
        >
          <User className="w-4 h-4" />
          1. Dados Pessoais
        </button>
        <button
          onClick={() => setActiveTab('address')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all border-b-2 cursor-pointer ${
            activeTab === 'address'
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-address"
        >
          <MapPin className="w-4 h-4" />
          2. Endereço
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all border-b-2 cursor-pointer ${
            activeTab === 'settings'
              ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-settings"
        >
          <FileSpreadsheet className="w-4 h-4" />
          3. Finalização
        </button>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-5 py-2">
        {activeTab === 'personal' && (
          <div className="space-y-4 animate-fadeIn" id="form-section-personal">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Nome Completo <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={personal.fullName}
                    onChange={(e) => setPersonal({ ...personal, fullName: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    placeholder="Ex: João da Silva Santos"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  CPF <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={personal.cpf}
                    onChange={handleCpfChange}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    placeholder="000.000.000-00"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  RG (Identidade)
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={personal.rg}
                    onChange={(e) => setPersonal({ ...personal, rg: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    placeholder="00.000.000-0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Data de Nascimento <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={personal.birthDate}
                    onChange={(e) => setPersonal({ ...personal, birthDate: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Nacionalidade
                </label>
                <input
                  type="text"
                  value={personal.nationality}
                  onChange={(e) => setPersonal({ ...personal, nationality: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Ex: Brasileiro(a)"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Estado Civil
                </label>
                <select
                  value={personal.maritalStatus}
                  onChange={(e) => setPersonal({ ...personal, maritalStatus: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none bg-white"
                >
                  <option value="">Escolha...</option>
                  <option value="Solteiro(a)">Solteiro(a)</option>
                  <option value="Casado(a)">Casado(a)</option>
                  <option value="Divorciado(a)">Divorciado(a)</option>
                  <option value="Viúvo(a)">Viúvo(a)</option>
                  <option value="União Estável">União Estável</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Profissão/Ocupação
                </label>
                <input
                  type="text"
                  value={personal.profession}
                  onChange={(e) => setPersonal({ ...personal, profession: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Ex: Autônomo, Estudante"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Telefone <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={personal.phone}
                    onChange={handlePhoneChange}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    placeholder="(00) 90000-0000"
                    required
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  E-mail <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={personal.email}
                    onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    placeholder="email@exemplo.com.br"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('address')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                Prosseguir para Endereço
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'address' && (
          <div className="space-y-4 animate-fadeIn" id="form-section-address">
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex gap-3 items-start mb-4">
              <Search className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-indigo-950">Busca Automática de CEP</h4>
                <p className="text-xs text-indigo-800 leading-relaxed mt-0.5">
                  Digite o CEP completo para localizarmos as ruas de forma automatizada no banco de dados dos Correios.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  CEP <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Map className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={address.cep}
                    onChange={handleCepChange}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm font-semibold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                    placeholder="00000-000"
                    required
                  />
                  {cepLoading && (
                    <div className="absolute right-3 top-2.5">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-600 border-t-transparent"></div>
                    </div>
                  )}
                </div>
                {cepError && <p className="text-[10px] text-rose-500 mt-1 font-semibold">{cepError}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Logradouro (Rua, Avenida, Praça) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Ex: Rua das Flores"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Número <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={address.number}
                  onChange={(e) => setAddress({ ...address, number: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Ex: 500 ou S/N"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Complemento (Apto, Bloco, Casa)
                </label>
                <input
                  type="text"
                  value={address.complement}
                  onChange={(e) => setAddress({ ...address, complement: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Ex: Apto 32"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Bairro <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={address.neighborhood}
                  onChange={(e) => setAddress({ ...address, neighborhood: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Prado"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Cidade <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                  placeholder="Belo Horizonte"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Estado <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none uppercase"
                  placeholder="EX: MG"
                  maxLength={2}
                  required
                />
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setActiveTab('personal')}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                Prosseguir para Finalização
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4 animate-fadeIn" id="form-section-settings">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Finalidade do Documento
              </label>
              <input
                type="text"
                value={config.purpose}
                onChange={(e) => setConfig({ ...config, purpose: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                placeholder="Ex: Fins Bancários, Comprovação de Residência de Aluguel"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Data do Documento <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={config.declarationDate}
                onChange={(e) => setConfig({ ...config, declarationDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                required
              />
            </div>

            {/* Signature Options */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50 space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                Assinatura do Declarante
              </label>
              
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, signatureType: 'stylized' })}
                  className={`py-2 px-3 text-[11px] font-bold rounded-lg border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    config.signatureType === 'stylized'
                      ? 'border-indigo-600 bg-white text-indigo-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Keyboard className="w-4 h-4" />
                  Letra Cursiva
                </button>
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, signatureType: 'drawn' })}
                  className={`py-2 px-3 text-[11px] font-bold rounded-lg border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    config.signatureType === 'drawn'
                      ? 'border-indigo-600 bg-white text-indigo-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  Desenhar
                </button>
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, signatureType: 'manual' })}
                  className={`py-2 px-3 text-[11px] font-bold rounded-lg border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    config.signatureType === 'manual'
                      ? 'border-indigo-600 bg-white text-indigo-700 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-4 h-4 animate-pulse text-amber-500" />
                  Em branco
                </button>
              </div>

              {config.signatureType === 'stylized' && (
                <div className="space-y-2 animate-fadeIn pt-1">
                  <label className="block text-[10px] text-slate-500 font-bold uppercase">Escolha o estilo de caligrafia</label>
                  <div className="flex gap-2">
                    {['Brush Script MT, cursive', 'Lucida Handwriting, cursive', 'Georgia, serif'].map((font, idx) => (
                      <button
                        key={font}
                        type="button"
                        onClick={() => setConfig({ ...config, stylizedSignatureFont: font })}
                        className={`flex-1 py-2 px-3 rounded-lg border text-xs text-center transition-all bg-white cursor-pointer ${
                          config.stylizedSignatureFont === font 
                            ? 'border-indigo-600 bg-indigo-50/20 font-bold' 
                            : 'border-slate-200 text-slate-600'
                        }`}
                        style={{ fontFamily: font }}
                      >
                        {personal.fullName || 'Assinatura'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {config.signatureType === 'drawn' && (
                <div className="space-y-2 animate-fadeIn pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10px] text-slate-500 font-bold uppercase">Desenhe sua assinatura no quadro abaixo</label>
                    <button
                      type="button"
                      onClick={clearSignature}
                      className="text-[10px] text-rose-500 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
                      id="btn-clear-sig"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Limpar
                    </button>
                  </div>
                  <div className="border border-slate-300 rounded-xl bg-white overflow-hidden shadow-inner cursor-crosshair">
                    <canvas
                      ref={signatureCanvasRef}
                      width={380}
                      height={110}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                      className="w-full h-[110px]"
                    />
                  </div>
                  <p className="text-[9px] text-slate-400">Assine com o mouse ou passe o dedo se estiver no celular.</p>
                </div>
              )}

              {config.signatureType === 'manual' && (
                <div className="animate-fadeIn pt-1 p-2 bg-amber-50 rounded-lg border border-amber-100">
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    <strong>Assinatura em branco:</strong> Será impressa apenas uma linha tracejada acima do seu nome completo para que a assinatura ocorra de próprio punho após a impressão física do papel.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Anotações ou Cláusula Personalizada (Opcional)
              </label>
              <textarea
                value={config.customNotes}
                onChange={(e) => setConfig({ ...config, customNotes: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none h-16"
                placeholder="Ex desejável: Declaramos para fins de direito que o declarante reside no local sob condições de dependente familiar."
              />
            </div>

            <div className="pt-4 flex justify-between gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('address')}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Voltar
              </button>
              
              <button
                type="button"
                onClick={onSaveRecord}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 rounded-xl shadow-md text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                id="btn-save-record"
              >
                <ShieldCheck className="w-4 h-4" />
                Registrar no Histórico
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
