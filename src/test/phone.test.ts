import { describe, expect, it } from 'vitest';
import { joinPhone, splitPhone, whatsAppNumber } from '../features/ordering/phone';

describe('international phone entry', () => {
  it('defaults a Ugandan local number to +256 for WhatsApp', () => {
    expect(whatsAppNumber('0774 234 739')).toBe('256774234739');
  });
  it('preserves another selected country code', () => {
    expect(joinPhone('254', '0712 345 678')).toBe('+254712345678');
    expect(whatsAppNumber('+254712345678')).toBe('254712345678');
  });
  it('restores the selected code and national number when editing saved details', () => {
    expect(splitPhone('+256703980570')).toEqual({ dial: '256', national: '703980570' });
  });
});
