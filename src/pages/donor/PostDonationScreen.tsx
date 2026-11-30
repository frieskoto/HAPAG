import { useState, type FormEvent } from 'react';
import { AlertTriangle, Clock, Package, Wheat, Carrot, Utensils, Milk, Snowflake, Thermometer, Flame } from 'lucide-react';
import { FOOD_CATEGORIES, STORAGE_TYPES, ALLERGEN_OPTIONS, FOOD_IMAGE_PRESETS } from '../../data/fixtures';
import { validateDonationSafety } from '../../utils/foodSafety';
import { toLocalDateTimeInput } from '../../utils/donationForm';
import { CITY_COORDS } from '../../data/locations';
import { DONATION_UNITS, getDonationOptionsError } from '../../utils/donationOptions';
import type { Donation, User } from '../../types';

interface PostDonationScreenProps {
  currentUser: User;
  onCancel: () => void;
  onSubmit: (payload: Partial<Donation> & { foodName: string; quantity: number }) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function PostDonationScreen({ currentUser, onCancel, onSubmit, showToast }: PostDonationScreenProps) {
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('Bread and Bakery');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('pieces');
  const [estimatedServings, setEstimatedServings] = useState('');
  const [prepDateTime, setPrepDateTime] = useState(() => toLocalDateTimeInput(new Date()));
  const [expiryDateTime, setExpiryDateTime] = useState(() => toLocalDateTimeInput(new Date(Date.now() + 4 * 3_600_000)));
  const [collectionDeadline, setCollectionDeadline] = useState(() => toLocalDateTimeInput(new Date(Date.now() + 3 * 3_600_000)));
  const [storageReq, setStorageReq] = useState('Ambient');
  const [allergens, setAllergens] = useState<string[]>([]);
  const [pickupCity, setPickupCity] = useState(currentUser.city);
  const [approxLocation, setApproxLocation] = useState(currentUser.barangay || currentUser.city);
  const [exactPickupAddress, setExactPickupAddress] = useState(currentUser.exactAddress || '');
  const [pickupWindow, setPickupWindow] = useState('');
  const [instructions, setInstructions] = useState('');
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);
  const [validationError, setValidationError] = useState('');
  const nowInput = toLocalDateTimeInput(new Date());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setValidationError('');
    const qtyNum = Number(quantity);
    const servings = Number(estimatedServings);
    const optionsError = getDonationOptionsError({ category, storageReq, quantity: qtyNum, unit, estimatedServings: servings });
    if (optionsError) { setValidationError(optionsError); return; }
    if (!description.trim() || !approxLocation.trim() || !exactPickupAddress.trim()) {
      setValidationError('Add a food description, pickup area, and exact pickup address.');
      return;
    }
    if (!Number.isInteger(servings) || servings <= 0) {
      setValidationError('Enter the estimated servings as a whole number greater than 0.');
      return;
    }
    const safety = validateDonationSafety({ foodName, quantity: qtyNum, expiryDateTime, prepDateTime, collectionDeadline, safetyConfirmed });
    if (!safety.valid) {
      setValidationError(safety.error || 'Review the food safety details.');
      showToast(safety.error || 'Review the food safety details.', 'error');
      return;
    }
    onSubmit({
      foodName: foodName.trim(), category, description: description.trim(), quantity: qtyNum, unit,
      estimatedServings: servings, estimatedValuePhp: 0,
      imagePreset: FOOD_IMAGE_PRESETS.find(p => p.category === category)?.id || 'other',
      prepDateTime: new Date(prepDateTime).toISOString(),
      expiryDateTime: new Date(expiryDateTime).toISOString(),
      collectionDeadline: new Date(collectionDeadline).toISOString(),
      storageReq, allergens, safetyConfirmed, donorCity: pickupCity, approxLocation: approxLocation.trim(), exactPickupAddress: exactPickupAddress.trim(),
      pickupWindow: pickupWindow.trim(), instructions: instructions.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="single-panel w-full min-w-0 max-w-3xl space-y-5 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#1E3A5F]">Post food donation</h2>
          <p className="mt-1 text-xs text-slate-600">Describe the food and when it can be safely collected.</p>
        </div>
        <button type="button" onClick={onCancel} className="btn-danger px-3 py-2 text-xs">Cancel</button>
      </div>
      {validationError && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[#E3C1C5] bg-[var(--danger-soft)] p-3 text-sm text-[var(--danger-deep)]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{validationError}</span>
      </div>}
      <fieldset className="surface space-y-4 p-4">
        <legend className="px-1 text-sm font-semibold">Food details</legend>
        <fieldset>
          <legend className="form-label mb-2">Food type</legend>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {FOOD_CATEGORIES.map(c => {
              const Icon = c === 'Bread and Bakery' ? Wheat : c === 'Fruits and Vegetables' ? Carrot : c === 'Prepared Meals' ? Utensils : c === 'Dairy Products' ? Milk : Package;
              return <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
                className={`flex items-center gap-2 rounded-lg border p-3 text-left text-xs font-medium transition cursor-pointer ${category === c ? 'border-[#1E3A5F] bg-[#EFF6FF] text-[#1E3A5F]' : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-[#F8FAFC]'}`}>
                <Icon className="h-4 w-4 shrink-0" />{c}
              </button>;
            })}
          </div>
        </fieldset>
        <label className="block"><span className="form-label">Food name *</span>
          <input required className="form-field" value={foodName} onChange={e => setFoodName(e.target.value)} placeholder="e.g., Freshly baked pandesal" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="form-label">Quantity *</span>
            <input required type="number" min={unit === 'kg' ? '0.01' : '1'} step={unit === 'kg' ? '0.01' : '1'} className="form-field" value={quantity} onChange={e => setQuantity(e.target.value)} />
          </label>
          <label className="block"><span className="form-label">Unit *</span>
            <select className="form-field" value={unit} onChange={e => setUnit(e.target.value)}>
              {DONATION_UNITS.map(u => <option key={u}>{u}</option>)}
            </select>
          </label>
        </div>
        <label className="block"><span className="form-label">Estimated servings *</span>
          <input required type="number" min="1" step="1" className="form-field" value={estimatedServings} onChange={e => setEstimatedServings(e.target.value)} aria-describedby="servings-help" />
          <span id="servings-help" className="mt-1 block text-xs text-slate-600">Estimate how many people this food can serve.</span>
        </label>
        <label className="block"><span className="form-label">Description and packaging *</span>
          <textarea required rows={3} className="form-field" value={description} onChange={e => setDescription(e.target.value)} placeholder="Condition, packaging, and ingredients" />
        </label>
      </fieldset>
      <fieldset className="surface space-y-4 p-4">
        <legend className="px-1 text-sm font-semibold"><span className="inline-flex items-center gap-2"><Clock className="h-4 w-4" /> Safe collection times</span></legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="form-label">Prepared at *</span>
            <input required type="datetime-local" max={nowInput} className="form-field" value={prepDateTime} onChange={e => setPrepDateTime(e.target.value)} />
          </label>
          <label className="block"><span className="form-label">Best before / expiry *</span>
            <input required type="datetime-local" min={nowInput} className="form-field" value={expiryDateTime} onChange={e => setExpiryDateTime(e.target.value)} />
          </label>
        </div>
        <label className="block"><span className="form-label">Latest safe collection *</span>
          <input required type="datetime-local" min={nowInput} max={expiryDateTime || undefined} className="form-field" value={collectionDeadline} onChange={e => setCollectionDeadline(e.target.value)} aria-describedby="collection-help" />
          <span id="collection-help" className="mt-1 block text-xs text-slate-600">Choose a future time at or before the food expires.</span>
        </label>
      </fieldset>
      <fieldset className="surface space-y-4 p-4">
        <legend className="px-1 text-sm font-semibold">Storage and allergens</legend>
        <fieldset><legend className="form-label mb-2">Storage required</legend>
          <div className="grid gap-2 sm:grid-cols-2">{STORAGE_TYPES.map(st => {
            const Icon = st.id === 'Frozen' ? Snowflake : st.id === 'Chilled' ? Thermometer : st.id === 'Hot-Hold' ? Flame : Package;
            return <button key={st.id} type="button" aria-pressed={storageReq === st.id} onClick={() => setStorageReq(st.id)} className={`flex items-center gap-2 rounded-lg border p-3 text-left text-xs font-medium cursor-pointer ${storageReq === st.id ? 'border-[#1E3A5F] bg-[#EFF6FF]' : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'}`}><Icon className="h-4 w-4 shrink-0" />{st.label}</button>;
          })}</div>
        </fieldset>
        <fieldset><legend className="form-label mb-2">Contains these allergens</legend>
          <div className="grid gap-2 sm:grid-cols-2">{ALLERGEN_OPTIONS.map(al => <label key={al} className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" className="h-4 w-4 accent-[#1E3A5F]" checked={allergens.includes(al)} onChange={e => setAllergens(prev => e.target.checked ? [...prev, al] : prev.filter(item => item !== al))} />{al}
          </label>)}</div>
        </fieldset>
      </fieldset>
      <fieldset className="surface space-y-4 p-4">
        <legend className="px-1 text-sm font-semibold">Pickup details</legend>
        <label className="block"><span className="form-label">Pickup city *</span>
          <select required className="form-field" value={pickupCity} onChange={e => {
            setPickupCity(e.target.value);
            setApproxLocation('');
            setExactPickupAddress('');
          }}>
            {!Object.hasOwn(CITY_COORDS, pickupCity) && <option value={pickupCity}>{pickupCity || 'Choose a city'}</option>}
            {Object.keys(CITY_COORDS).map(city => <option key={city} value={city}>{city}</option>)}
          </select>
        </label>
        <label className="block"><span className="form-label">Pickup area *</span>
          <input required className="form-field" value={approxLocation} onChange={e => setApproxLocation(e.target.value)} />
        </label>
        <label className="block"><span className="form-label">Exact pickup address *</span>
          <input required className="form-field" value={exactPickupAddress} onChange={e => setExactPickupAddress(e.target.value)} />
        </label>
        <label className="block"><span className="form-label">Pickup availability</span>
          <input className="form-field" value={pickupWindow} onChange={e => setPickupWindow(e.target.value)} placeholder="e.g., Any time before the collection deadline" />
        </label>
        <label className="block"><span className="form-label">Pickup instructions</span>
          <textarea rows={2} className="form-field" value={instructions} onChange={e => setInstructions(e.target.value)} placeholder="e.g., Ask for the manager at the rear entrance" />
        </label>
      </fieldset>
      <label className="flex cursor-pointer items-start gap-3">
        <input required type="checkbox" checked={safetyConfirmed} onChange={e => setSafetyConfirmed(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[#1E3A5F]" />
        <span className="text-xs leading-relaxed text-slate-600"><strong className="text-[#1E3A5F]">Food safety certification: </strong>I certify that this food is wholesome, unspoiled, properly stored, and safe for human consumption in accordance with Philippine food safety regulations.</span>
      </label>
      <button type="submit" className="btn-success w-full px-4 py-3 text-sm">Post donation and notify organizations</button>
    </form>
  );
}
