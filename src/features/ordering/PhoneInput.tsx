import { inputClass } from './ui';
import { joinPhone, phoneCountries, splitPhone } from './phone';

export function PhoneInput({ value, onChange, required = false, label = 'Telephone number' }: { value: string; onChange: (value: string) => void; required?: boolean; label?: string }) {
  const { dial, national } = splitPhone(value);
  return <label className="block text-sm font-semibold">{label}
    <span className="mt-1 flex gap-2">
      <select aria-label="Country code" className="w-[9.5rem] shrink-0 rounded-lg border border-input bg-background px-2 py-2.5 text-sm" value={dial} onChange={e => onChange(joinPhone(e.target.value, national))}>
        {phoneCountries.map(country => <option key={country.dial} value={country.dial}>{country.name} +{country.dial}</option>)}
      </select>
      <input required={required} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={15} aria-label="Phone number without country code" className={`${inputClass} mt-0`} value={national} placeholder="703 980 570" onChange={e => onChange(joinPhone(dial, e.target.value))} />
    </span>
    <span className="mt-1 block text-xs font-normal text-muted-foreground">Choose the country code, then enter the number. This creates a reliable WhatsApp link.</span>
  </label>;
}
