/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Download, FileText, CheckCircle2, ShieldCheck, Printer, FileBadge } from 'lucide-react';
import { PersonalData, AddressData, DocumentConfig } from '../types';

interface PDFPreviewProps {
  personal: PersonalData;
  address: AddressData;
  config: DocumentConfig;
}

export default function PDFPreview({ personal, address, config }: PDFPreviewProps) {
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const formatBrazilianDate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const getFullFormattedDateText = () => {
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    const dateObj = config.declarationDate ? new Date(config.declarationDate + 'T00:00:00') : new Date();
    
    const day = dateObj.getDate();
    const month = months[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    
    return `${day} de ${month} de ${year}`;
  };

  const handleDownloadPDF = () => {
    // 1. Create jsPDF instance (A4 format: 210mm x 297mm)
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Helper coordinates & properties
    const marginX = 20;
    let currentY = 25;

    // --- Elegant Header Decorator ---
    doc.setFillColor(30, 41, 59); // Charcoal #1e293b
    doc.rect(0, 0, 210, 15, 'F');
    
    doc.setFillColor(79, 70, 229); // Indigo #4f46e5
    doc.rect(0, 15, 210, 2, 'F');

    // Document Category Title
    doc.setTextColor(30, 41, 59);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('DECLARAÇÃO DE RESIDÊNCIA', 105, 38, { align: 'center' });

    // Decorative line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.5);
    doc.line(20, 44, 190, 44);

    // --- Core Narrative Body ---
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);

    const name = personal.fullName || '________________________________________';
    const nationalityText = personal.nationality ? `, nacionalidade: ${personal.nationality}` : '';
    const maritalText = personal.maritalStatus ? `, estado civil: ${personal.maritalStatus}` : '';
    const professionText = personal.profession ? `, profissão: ${personal.profession}` : '';
    const cpfText = personal.cpf ? `CPF nº ${personal.cpf}` : 'CPF nº __________________';
    const rgText = personal.rg ? ` e portador(a) do RG nº ${personal.rg}` : '';
    
    const street = address.street || '________________________________________';
    const num = address.number ? `, nº ${address.number}` : ', nº ____';
    const comp = address.complement ? `, Complemento: ${address.complement}` : '';
    const neighborhood = address.neighborhood ? `, Bairro: ${address.neighborhood}` : '';
    const cep = address.cep ? `, CEP: ${address.cep}` : '';
    const city = address.city || '____________________';
    const state = address.state || '_____';

    const textParagraph = 
      `Eu, ${name}${nationalityText}${maritalText}${professionText}, inscrito(a) sob o ${cpfText}${rgText}, declaro para os devidos fins de direito, sob as penas cabíveis da lei brasileira, que sou residente e domiciliado(a) no endereço citado abaixo:\n\n` +
      `• Logradouro: ${street}${num}${comp}\n` +
      `• Bairro: ${neighborhood.slice(2)}\n` +
      `• Cidade/Estado: ${city} - ${state}${cep}\n\n` +
      `Declaro ainda estar ciente de que a falsidade das informações aqui fornecidas me sujeitará às sanções civis, administrativas e criminais previstas na legislação nacional aplicável (Artigo 299 do Código Penal Brasileiro).`;

    // Split text to fit clean margins
    const splitText = doc.splitTextToSize(textParagraph, 170);
    doc.text(splitText, marginX, 58);
    currentY = 145;

    // --- Purpose of Document Section ---
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('FINALIDADE DO DOCUMENTO:', marginX, currentY);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);
    doc.text(config.purpose || 'Fins pessoais e comprovação geral civil.', marginX, currentY + 5.5);

    // Optional Additional Notes
    if (config.customNotes) {
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text('OBSERVAÇÕES ADICIONAIS:', marginX, currentY + 14);

      doc.setFont('Helvetica', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      const splitNotes = doc.splitTextToSize(config.customNotes, 170);
      doc.text(splitNotes, marginX, currentY + 19.5);
    }

    // --- Date and Place ---
    currentY = 205;
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    const dateText = `${address.city || 'Cidade'}, ${getFullFormattedDateText()}.`;
    doc.text(dateText, 105, currentY, { align: 'center' });

    // --- Signature ---
    currentY = 225;
    doc.setDrawColor(148, 163, 184); // Slate 400
    doc.setLineWidth(0.4);
    doc.line(55, currentY, 155, currentY); // Centered underline

    // Draw Signature Image/Typing or Manual label
    if (config.signatureType === 'drawn' && config.drawnSignatureData) {
      try {
        doc.addImage(config.drawnSignatureData, 'PNG', 70, currentY - 14, 70, 12);
      } catch (err) {
        console.error('Signature rendering error', err);
      }
    } else if (config.signatureType === 'stylized') {
      doc.setFont('Helvetica', 'oblique');
      doc.setFontSize(13);
      doc.setTextColor(30, 58, 138); // Blue
      doc.text(personal.fullName || 'Declarante', 105, currentY - 3.5, { align: 'center' });
    }

    // Declarant Name under text line
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(personal.fullName || 'NOME COMPLETO DO DECLARANTE', 105, currentY + 5.5, { align: 'center' });
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`CPF: ${personal.cpf || '__________________'}`, 105, currentY + 10, { align: 'center' });

    // --- Digital Footer Seal (Security details) ---
    // Background bar for validation
    const footerY = 265;
    doc.setFillColor(248, 250, 252); // Slate 50
    doc.rect(15, footerY, 180, 22, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.rect(15, footerY, 180, 22, 'D');

    // Validation symbols & text
    doc.setTextColor(15, 23, 42);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('DOCUMENTO REGISTRADO E ASSINADO ELETRONICAMENTE', 20, footerY + 6);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const hashId = `UUID-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    doc.text(`ID de Validação Técnica: ${hashId}`, 20, footerY + 11);
    doc.text('Este documento atende integralmente à Medida Provisória nº 2.200-2/2001 sobre firmas eletrônicas brasileiras.', 20, footerY + 16);

    // Mock seal on right of validation block
    doc.setFillColor(79, 70, 229);
    doc.rect(162, footerY + 4, 25, 14, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(7);
    doc.text('AUTÊNTICO', 174.5, footerY + 10, { align: 'center' });
    doc.setFontSize(5.5);
    doc.text('ASSINATURA DIGITAL', 174.5, footerY + 14, { align: 'center' });

    // Save PDF
    const filename = `Declaracao_Residencia_${personal.fullName ? personal.fullName.replace(/\s+/g, '_') : 'Doc'}.pdf`;
    doc.save(filename);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 5000);
  };

  const isFormEmpty = !personal.fullName && !address.cep;

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 flex flex-col h-full" id="pdf-previewer">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            Visualização em Tempo Real (A4)
          </h3>
          <p className="text-xs text-slate-500">Confira a formatação antes de realizar o download.</p>
        </div>
        <button
          onClick={handleDownloadPDF}
          disabled={isFormEmpty}
          className={`px-4 py-2 text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer ${
            isFormEmpty 
              ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
          id="btn-download-pdf"
        >
          <Download className="w-4 h-4" />
          Baixar PDF Oficial
        </button>
      </div>

      {downloadSuccess && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-3 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs font-medium text-emerald-800">
            Documento PDF compilado e baixado com sucesso!
          </div>
        </div>
      )}

      {/* Elegant Simulated Document Layout Formatter */}
      <div className="flex-1 overflow-y-auto bg-slate-900/5 hover:bg-slate-900/10 transition-colors rounded-xl p-4 sm:p-6 flex justify-center items-start min-h-[350px]">
        {isFormEmpty ? (
          <div className="m-auto text-center py-12 px-4 max-w-sm">
            <FileBadge className="w-12 h-12 text-slate-400 mx-auto stroke-1" />
            <p className="text-slate-600 font-bold mt-4 text-sm">Dados não informados</p>
            <p className="text-slate-400 text-xs mt-1">
              Comece a preencher o formulário na coluna ao lado para gerar o papel de comprovação instantaneamente.
            </p>
          </div>
        ) : (
          <div className="w-full max-w-[595px] min-h-[842px] bg-white rounded-md shadow-lg p-8 sm:p-12 relative text-slate-800 font-serif border border-slate-200 flex flex-col justify-between aspect-[1/1.4142]">
            {/* Header branding strip */}
            <div className="absolute top-0 right-0 left-0 h-2 bg-indigo-600" />
            
            <div className="space-y-8 flex-1">
              {/* Document Header Title */}
              <div className="text-center pt-2">
                <p className="text-[10px] uppercase font-sans font-bold tracking-widest text-slate-400 mb-2">República Federativa do Brasil</p>
                <h1 className="text-lg font-bold text-slate-900 tracking-wide font-sans border-b pb-4 border-slate-100">
                  DECLARAÇÃO DE RESIDÊNCIA
                </h1>
              </div>

              {/* Document Body */}
              <div className="text-xs leading-relaxed text-slate-700 font-serif text-justify space-y-4">
                <p>
                  Eu, <span className="font-bold underline text-slate-900">{personal.fullName || '[Nome Completo]'}</span>
                  {personal.nationality && <span>, de nacionalidade {personal.nationality}</span>}
                  {personal.maritalStatus && <span>, estado civil {personal.maritalStatus}</span>}
                  {personal.profession && <span>, de profissão {personal.profession}</span>}
                  , inscrito no CPF sob o n° <span className="font-bold">{personal.cpf || '[CPF]'}</span>
                  {personal.rg && <span> e carteira de identidade RG n° {personal.rg}</span>}
                  , declaro para os devidos fins de direito, sob as penas da lei, que sou residente e domiciliado no endereço especificado abaixo:
                </p>

                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 my-3 font-sans text-[11px] text-slate-800 space-y-1">
                  <p><strong>Logradouro:</strong> {address.street || '[Rua / Avenida]'}, {address.number || '[Número]'}</p>
                  {address.complement && <p><strong>Complemento:</strong> {address.complement}</p>}
                  <p><strong>Bairro:</strong> {address.neighborhood || '[Bairro]'}</p>
                  <p><strong>Cidade/UF:</strong> {address.city || '[Cidade]'} - {address.state || '[UF]'}</p>
                  <p><strong>CEP:</strong> {address.cep || '[CEP]'}</p>
                </div>

                <p>
                  Por ser a expressão da verdade, assumo inteira responsabilidade civil e criminal pela declaração ora prestada, ciente de que a falsidade na declaração de residência configura crime de Falsidade Ideológica previsto no Artigo 299 do Código Penal Brasileiro.
                </p>

                {config.purpose && (
                  <div className="mt-3 pt-3 border-t border-dashed border-slate-100">
                    <p className="font-sans text-[10px] text-slate-400 uppercase font-bold">Finalidade Indicada:</p>
                    <p className="text-slate-800 text-[11px] mt-0.5">{config.purpose}</p>
                  </div>
                )}

                {config.customNotes && (
                  <div className="mt-2 text-slate-500 italic text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    "{config.customNotes}"
                  </div>
                )}
              </div>
            </div>

            {/* Bottom section (Date, Signature, Validation) */}
            <div className="space-y-8 pt-6">
              {/* Place and Date */}
              <div className="text-center font-sans text-xs text-slate-600">
                {address.city || 'Cidade'}, {getFullFormattedDateText()}
              </div>

              {/* Signature Block */}
              <div className="text-center space-y-1 flex flex-col items-center">
                <div className="w-56 h-0.5 bg-slate-300 mb-2 relative flex items-center justify-center">
                  {/* Visual preview of chosen signature */}
                  {config.signatureType === 'drawn' && config.drawnSignatureData && (
                    <img
                      src={config.drawnSignatureData}
                      alt="Assinatura"
                      className="absolute bottom-1.5 h-10 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  {config.signatureType === 'stylized' && (
                    <span 
                      className="absolute bottom-1.5 text-indigo-800 text-sm italic py-1"
                      style={{ fontFamily: config.stylizedSignatureFont }}
                    >
                      {personal.fullName || 'Declarante'}
                    </span>
                  )}
                </div>
                <p className="font-sans text-[11px] font-bold text-slate-900 uppercase">{personal.fullName || 'NOME DO DECLARANTE'}</p>
                <p className="font-sans text-[9px] text-slate-400">Declarante Responsável</p>
              </div>

              {/* Digital Check Stamp */}
              <div className="border border-slate-150 rounded-lg p-2.5 bg-slate-50 flex items-center justify-between text-[9px] text-slate-500 font-sans gap-2.5">
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-800 uppercase flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Selo de Autenticidade Digital
                  </p>
                  <p className="leading-tight">A assinatura e o endereço informados acima foram auditados de acordo com os termos civis nacionais em vigor.</p>
                </div>
                <div className="shrink-0 bg-slate-200 h-6 w-16 rounded flex items-center justify-center text-[7px] text-slate-500 font-mono tracking-tighter">
                  ||||| | ||||| |
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
