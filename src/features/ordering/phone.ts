export const phoneCountries = [
  { name: 'Uganda', dial: '256' },
  { name: 'Kenya', dial: '254' },
  { name: 'Tanzania', dial: '255' },
  { name: 'Rwanda', dial: '250' },
  { name: 'Burundi', dial: '257' },
  { name: 'South Sudan', dial: '211' },
  { name: 'DR Congo', dial: '243' },
  { name: 'Nigeria', dial: '234' },
  { name: 'Ghana', dial: '233' },
  { name: 'United Kingdom', dial: '44' },
  { name: 'United States', dial: '1' },
] as const;

export function splitPhone(value: string) {
  const digits = value.replace(/\D/g, '');
  const country = [...phoneCountries].sort((a, b) => b.dial.length - a.dial.length).find(c => digits.startsWith(c.dial));
  const dial = country?.dial ?? '256';
  const national = country ? digits.slice(dial.length) : digits.replace(/^0+/, '');
  return { dial, national };
}

export function joinPhone(dial: string, national: string) {
  const local = national.replace(/\D/g, '').replace(/^0+/, '');
  return local ? `+${dial}${local}` : '';
}

export function whatsAppNumber(phone: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0') && digits.length >= 10) return `256${digits.slice(1)}`;
  if (/^7\d{8}$/.test(digits)) return `256${digits}`;
  return digits;
}
