import { useState, useMemo, type FormEvent } from 'react';
import { AlertTriangle, Clock, Sparkles } from 'lucide-react';
import {
  FOOD_CATEGORIES,
  STORAGE_TYPES,
  ALLERGEN_OPTIONS,
  FOOD_IMAGE_PRESETS,
} from '../../data/fixtures';
import { validateDonationSafety } from '../../utils/foodSafety';
import type { Donation, User } from '../../types';

interface PostDonationScreenProps {
  currentUser: User;
  onCancel: () => void;
  onSubmit: (payload: Partial<Donation> & { foodName: string; quantity: number }) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function PostDonationScreen({
  currentUser,
  onCancel,
  onSubmit,
  showToast,
}: PostDonationScreenProps) {
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('Bread and Bakery');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('50');
  const [unit, setUnit] = useState('pieces');
  const [imagePreset, setImagePreset] = useState('bread');
  const [prepDateTime, setPrepDateTime] = useState('2026-11-29T07:00');
  const [expiryDateTime, setExpiryDateTime] = useState('2026-11-30T18:00');
  const [collectionDeadline, setCollectionDeadline] = useState('6:00 PM Today');
  const [storageReq, setStorageReq] = useState('Ambient');
  const [allergens, setAllergens] = useState<string[]>(['Gluten / Wheat']);
  const [pickupWindow, setPickupWindow] = useState('2:00 PM - 6:00 PM');
  const [instructions, setInstructions] = useState('');
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);
  const [validationError, setValidationError] = useState('');

  const isExpired = useMemo(() => {
    if (!expiryDateTime) return false;
    const exp = new Date(expiryDateTime);
    const currentRef = new Date('2026-11-29T13:11');
    return exp <= currentRef;
  }, [expiryDateTime]);

  const toggleAllergen = (item: string) => {
    setAllergens((prev) => (prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setValidationError('');

    const qtyNum = Number(quantity);
    if (!description.trim()) {
      setValidationError('Please fill in the food name, description, and a valid quantity greater than 0.');
      return;
    }

    const safety = validateDonationSafety(
      {
        foodName,
        quantity: qtyNum,
        expiryDateTime,
        safetyConfirmed,
      },
      new Date('2026-11-29T13:11')
    );

    if (!safety.valid) {
      setValidationError(safety.error || 'Food safety validation failed.');
      if (safety.error?.toLowerCase().includes('expired')) {
        showToast('Expired food cannot be donated under HAPAG Food Safety Rules.', 'error');
      }
      return;
    }

    const estimatedServings =
      unit === 'meal boxes' || unit === 'kg'
        ? qtyNum
        : unit === 'packs'
        ? qtyNum * 2
        : Math.max(1, Math.round(qtyNum / 3));

    onSubmit({
      foodName: foodName.trim(),
      category,
      description: description.trim(),
      quantity: qtyNum,
      unit,
      estimatedServings,
      estimatedValuePhp: qtyNum * 20,
      imagePreset,
      prepDateTime: prepDateTime.replace('T', ' '),
      expiryDateTime: expiryDateTime.replace('T', ' '),
      collectionDeadline,
      storageReq,
      allergens,
      pickupWindow,
      instructions: instructions.trim() || 'Standard front-desk donor turnover.',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 pb-4 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-[#1E3A5F]">Post Food Donation</h2>
          <p className="text-[11px] text-slate-500">All fields screened against HAPAG food safety rules.</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-bold text-slate-500 hover:text-[#1E3A5F] cursor-pointer"
        >
          Cancel
        </button>
      </div>

      {validationError && (
        <div className="p-3 rounded-2xl bg-[#FEF2F2] border border-[#FCA9A0] text-[#8C2F25] text-xs font-semibold flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-[#B93A2F] shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0]">
        <label className="block text-xs font-bold text-[#1E3A5F] mb-2">Food Photo / Visual Preview</label>
        <div className="grid grid-cols-5 gap-1.5">
          {FOOD_IMAGE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setImagePreset(preset.id);
                setCategory(preset.category);
              }}
              className={`p-2 rounded-xl flex flex-col items-center justify-center border-2 transition cursor-pointer ${
                imagePreset === preset.id ? 'border-[#DC4C3E] bg-[#FFFFFF]' : 'border-transparent bg-[#F8FAFC]/60'
              }`}
            >
              <span className="text-xl">{preset.emoji}</span>
              <span className="text-[9px] font-bold text-slate-600 mt-1 truncate w-full text-center">
                {preset.id}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Food Name *</label>
          <input
            type="text"
            placeholder="e.g., Freshly Baked Pandesal & Monay"
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Food Category *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
          >
            {FOOD_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Quantity *</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Unit *</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
            >
              <option value="pieces">pieces</option>
              <option value="meal boxes">meal boxes</option>
              <option value="packs">packs</option>
              <option value="kg">kg</option>
              <option value="trays">trays</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Description & Packaging *</label>
          <textarea
            rows={2}
            placeholder="Describe condition, packaging, and ingredients..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
          />
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-3">
        <h3 className="text-xs font-extrabold text-[#1E3A5F] flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#DC4C3E]" /> Timestamps & Shelf-Life Validation
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Preparation Time</label>
            <input
              type="datetime-local"
              value={prepDateTime}
              onChange={(e) => setPrepDateTime(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-[11px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Best-Before / Expiry *</label>
            <input
              type="datetime-local"
              value={expiryDateTime}
              onChange={(e) => setExpiryDateTime(e.target.value)}
              className={`w-full px-2.5 py-2 rounded-xl border text-[11px] ${
                isExpired ? 'bg-[#FEF2F2] border-[#DC4C3E] text-[#A8372B] font-bold' : 'bg-[#FFFFFF] border-[#E2E8F0]'
              }`}
            />
          </div>
        </div>
        {isExpired && (
          <p className="text-[11px] text-[#B93A2F] font-bold">
            ⚠ Warning: Selected best-before time is in the past. Update to a valid future time or discard food safely.
          </p>
        )}

        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Latest Safe Collection Deadline *</label>
          <input
            type="text"
            value={collectionDeadline}
            onChange={(e) => setCollectionDeadline(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
          />
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1.5">Storage Requirements *</label>
          <div className="grid grid-cols-2 gap-2">
            {STORAGE_TYPES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStorageReq(st.id)}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                  storageReq === st.id
                    ? 'border-[#1E3A5F] bg-[#DBEAFE]/60 text-[#1E3A5F]'
                    : 'border-[#E2E8F0] bg-[#FFFFFF] text-slate-600'
                }`}
              >
                <span>{st.icon}</span>
                <span className="text-[11px]">{st.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1.5">Allergen Information</label>
          <div className="flex flex-wrap gap-1.5">
            {ALLERGEN_OPTIONS.map((al) => {
              const active = allergens.includes(al);
              return (
                <button
                  key={al}
                  type="button"
                  onClick={() => toggleAllergen(al)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                    active ? 'bg-[#DC4C3E] text-white' : 'bg-[#F8FAFC] text-slate-600'
                  }`}
                >
                  {al}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Pickup Location</label>
            <input
              type="text"
              readOnly
              value={currentUser.barangay || currentUser.city}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC]/60 border border-[#E2E8F0] text-xs text-slate-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Pickup Availability</label>
            <input
              type="text"
              value={pickupWindow}
              onChange={(e) => setPickupWindow(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1E3A5F] mb-1">Additional Pickup Instructions</label>
          <input
            type="text"
            placeholder="e.g., Ask for duty manager at rear entrance"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-xs"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-3.5 rounded-2xl bg-[#DC4C3E] hover:bg-[#C43F32] text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        Post Donation & Notify Organizations
      </button>

      <label className="flex items-start gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={safetyConfirmed}
          onChange={(e) => setSafetyConfirmed(e.target.checked)}
          className="mt-0.5 accent-[#1E3A5F] w-4 h-4"
        />
        <span className="text-[11px] text-slate-600 leading-snug">
          <span className="font-bold text-[#1E3A5F]">Food safety certification: </span>
          I certify that this food is wholesome, unspoiled, properly stored, and safe for human consumption in accordance with Philippine food safety regulations.
        </span>
      </label>
    </form>
  );
}
