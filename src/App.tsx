/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LogOut, Settings, History, LayoutDashboard, UserCheck, 
  Key, ShieldCheck, CheckCircle2, Lock, FileText, Sparkles, RefreshCw
} from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import DataCollectorForm from './components/DataCollectorForm';
import PDFPreview from './components/PDFPreview';
import HistoryList from './components/HistoryList';
import { PersonalData, AddressData, DocumentConfig, SavedRecord } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'editor' | 'history' | 'settings'>('editor');
  const [savedRecords, setSavedRecords] = useState<SavedRecord[]>([]);
  
  // Settings tab states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');

  // Core Form states
  const [personal, setPersonal] = useState<PersonalData>({
    fullName: '',
    cpf: '',
    rg: '',
    birthDate: '',
    phone: '',
    email: '',
    nationality: 'Brasileiro(a)',
    maritalStatus: '',
    profession: ''
  });

  const [address, setAddress] = useState<AddressData>({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: ''
  });

  const [config, setConfig] = useState<DocumentConfig>({
    purpose: '',
    declarationDate: new Date().toISOString().split('T')[0],
    signatureType: 'stylized',
    stylizedSignatureFont: 'Brush Script MT, cursive',
    drawnSignatureData: '',
    customNotes: ''
  });

  // Check login state on mount
  useEffect(() => {
    const sessionUser = localStorage.getItem('pdf_app_session');
    if (sessionUser) {
      setCurrentUser(sessionUser);
    }

    // Load saved historical records
    const records = localStorage.getItem('pdf_app_records');
    if (records) {
      setSavedRecords(JSON.parse(records));
    }
  }, []);

  const handleLoginSuccess = (user: string) => {
    setCurrentUser(user);
    localStorage.setItem('pdf_app_session', user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('pdf_app_session');
    setActiveTab('editor');
  };

  // Save the current form as a historical record
  const handleSaveRecord = () => {
    const newRecord: SavedRecord = {
      id: `rec-${Date.now()}`,
      timestamp: new Date().toISOString(),
      personal: { ...personal },
      address: { ...address },
      config: { ...config }
    };

    const updated = [newRecord, ...savedRecords];
    setSavedRecords(updated);
    localStorage.setItem('pdf_app_records', JSON.stringify(updated));

    // Show visual indicator/message or go to history tab
    alert(`Registro de "${personal.fullName || 'Sem Nome'}" cadastrado com sucesso no histórico!`);
    setActiveTab('history');
  };

  // Load an existing record into the active form
  const handleLoadRecord = (record: SavedRecord) => {
    setPersonal(record.personal);
    setAddress(record.address);
    setConfig(record.config);
    setActiveTab('editor');
  };

  // Delete a specific record from history
  const handleDeleteRecord = (id: string) => {
    const updated = savedRecords.filter(item => item.id !== id);
    setSavedRecords(updated);
    localStorage.setItem('pdf_app_records', JSON.stringify(updated));
  };

  // Clear all history
  const handleClearAllHistory = () => {
    if (window.confirm('Tem certeza de que deseja apagar permanentemente todo o histórico de cadastros?')) {
      setSavedRecords([]);
      localStorage.removeItem('pdf_app_records');
    }
  };

  // Update password in local storage
  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsMsg('');

    if (!currentPassword.trim() || !newPassword.trim()) {
      setSettingsError('Preencha as senhas atual e nova.');
      return;
    }

    const storedUsers = localStorage.getItem('pdf_app_users');
    const users = storedUsers ? JSON.parse(storedUsers) : { 'admin': 'admin123' };
    const cleanUser = currentUser?.trim().toLowerCase() || 'admin';

    if (users[cleanUser] !== currentPassword) {
      setSettingsError('Senha atual incorreta.');
      return;
    }

    if (newPassword.length < 4) {
      setSettingsError('A nova senha deve ter no mínimo 4 caracteres.');
      return;
    }

    users[cleanUser] = newPassword;
    localStorage.setItem('pdf_app_users', JSON.stringify(users));
    setSettingsMsg('Senha atualizada com sucesso!');
    setCurrentPassword('');
    setNewPassword('');
  };

  // Welcome user depending on real time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Application Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo and App Title */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-150">
                <FileText className="w-5.5 h-5.5" />
              </div>
              <div>
                <h1 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-1">
                  PDF Residência
                </h1>
                <p className="text-[10px] text-slate-500 font-medium hidden sm:block">Gerador e Coletor de Dados com Validação</p>
              </div>
            </div>

            {/* Desktop Navigation Tabs */}
            <nav className="flex space-x-1" id="nav-tabs">
              <button
                onClick={() => setActiveTab('editor')}
                className={`px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'editor'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                id="tab-btn-editor"
              >
                <LayoutDashboard className="w-4 h-4" />
                Gerador
              </button>
              
              <button
                onClick={() => setActiveTab('history')}
                className={`px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer relative ${
                  activeTab === 'history'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                id="tab-btn-history"
              >
                <History className="w-4 h-4" />
                Histórico
                {savedRecords.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-indigo-600 text-white font-mono text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white">
                    {savedRecords.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
                id="tab-btn-settings"
              >
                <Settings className="w-4 h-4" />
                Segurança
              </button>
            </nav>

            {/* User Session Indicators */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-xs text-slate-400 font-medium">Logado como</span>
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                  {currentUser}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 border border-slate-200 hover:border-rose-150 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl transition-all cursor-pointer"
                title="Desconectar do Sistema"
                id="btn-logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col">
        {/* Horizontal Welcome Ribbon */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-indigo-950 text-white p-4 rounded-2xl shadow-sm border border-indigo-900/60">
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              {getGreeting()}, {currentUser || 'Visitante'}!
            </h2>
            <p className="text-xs text-indigo-200 mt-1">
              Colete dados pessoais de modo descomplicado e exporte uma declaração jurídica oficial em PDF em segundos.
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs bg-indigo-900/50 px-3 py-1.5 rounded-lg border border-indigo-800/60 font-mono">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Acesso Autorizado
          </div>
        </div>

        {/* Dynamic active view template panels */}
        <div className="flex-1">
          {activeTab === 'editor' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fadeIn" id="panel-editor-view">
              {/* Form Input Half (Left) */}
              <div className="lg:col-span-5 h-[calc(100vh-270px)] min-h-[580px]">
                <DataCollectorForm
                  personal={personal}
                  address={address}
                  config={config}
                  setPersonal={setPersonal}
                  setAddress={setAddress}
                  setConfig={setConfig}
                  onSaveRecord={handleSaveRecord}
                />
              </div>

              {/* Dynamic PDF Preview Half (Right) */}
              <div className="lg:col-span-7 h-[calc(100vh-270px)] min-h-[580px]">
                <PDFPreview
                  personal={personal}
                  address={address}
                  config={config}
                />
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="h-[calc(100vh-270px)] min-h-[500px] animate-fadeIn" id="panel-history-view">
              <HistoryList
                records={savedRecords}
                onLoadRecord={handleLoadRecord}
                onDeleteRecord={handleDeleteRecord}
                onClearAll={handleClearAllHistory}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-md mx-auto aspect-video animate-fadeIn" id="panel-settings-view">
              <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Key className="w-5 h-5 text-indigo-500" />
                    Gerenciamento de Acesso
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Altere sua senha de autenticação local ou crie chaves.</p>
                </div>

                {settingsMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3 items-start">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium text-emerald-800">{settingsMsg}</p>
                  </div>
                )}

                {settingsError && (
                  <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 items-start">
                    <ShieldCheck className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium text-rose-800">{settingsError}</p>
                  </div>
                )}

                <form onSubmit={handleUpdatePassword} className="space-y-4" id="update-password-form">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Usuário Atual
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-500 text-sm bg-slate-50 cursor-not-allowed outline-none"
                      value={currentUser || ''}
                      disabled
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Senha Atual
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="password"
                        required
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Insira a senha cadastrada"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Nova Senha
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="password"
                        required
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Mínimo de 4 dígitos"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md text-xs transition-all cursor-pointer"
                  >
                    Atualizar Senha
                  </button>
                </form>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-orange-50 text-orange-600">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-700">Segurança de Dados Local</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                      Todas as informações coletadas, logins de usuários e assinaturas desenhadas são salvos apenas na memória local do seu navegador (localStorage) para a máxima proteção da sua privacidade civil de ponta a ponta.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
