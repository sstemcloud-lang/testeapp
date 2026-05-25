/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PersonalData {
  fullName: string;
  cpf: string;
  rg: string;
  birthDate: string;
  phone: string;
  email: string;
  nationality: string;
  maritalStatus: string;
  profession: string;
}

export interface AddressData {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface DocumentConfig {
  purpose: string;
  declarationDate: string;
  signatureType: 'stylized' | 'drawn' | 'manual';
  stylizedSignatureFont: string;
  drawnSignatureData: string; // base64 representation of canvas signature
  customNotes: string;
}

export interface SavedRecord {
  id: string;
  timestamp: string;
  personal: PersonalData;
  address: AddressData;
  config: DocumentConfig;
}

export interface AppUser {
  id: string;
  username: string;
  name: string;
  role: string;
}
