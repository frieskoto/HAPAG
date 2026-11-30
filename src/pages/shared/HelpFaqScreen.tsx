export function HelpFaqScreen() {
  const faqs = [
    {
      q: 'Who picks the organization that receives a donation?',
      a: 'The organization does. Every posted offer is broadcast to all verified organizations in range, and each organization sees the offers ranked against its own storage, free capacity, distance and collection deadline. The first organization to accept reserves the donation for pickup.',
    },
    {
      q: 'What food items are prohibited on HAPAG?',
      a: 'Do not post expired, spoiled, or improperly stored food. The form checks collection and expiry times and requires your food-condition certification; it cannot inspect food. Shops and receiving organizations must check condition and handling before turnover.',
    },
    {
      q: 'How is address privacy protected?',
      a: 'Public discovery views only display barangay/city zones. Exact street pickup addresses are unlocked solely for the matched recipient organization and assigned delivery volunteer.',
    },
  ];
  return (
    <div className="single-panel space-y-3 max-w-3xl">
      <h2 className="text-lg font-semibold text-[#1E3A5F]">Help & food safety</h2>
      {faqs.map((f, idx) => (
        <div key={idx} className="surface p-3.5">
          <h3 className="text-xs font-semibold text-[#1E3A5F] mb-1">{f.q}</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{f.a}</p>
        </div>
      ))}
      <div className="pt-4 border-t border-[#E2E8F0]">
        <p className="text-xs leading-relaxed text-[#64748B]">
          <span className="font-semibold text-[#1E3A5F]">Demo & food safety notice.</span> Sample
          establishments and NGOs shown are fictional demonstration entities. HAPAG facilitates matching in
          alignment with Philippine food safety guidance and does not guarantee food safety; shops and
          receiving organizations must verify food condition upon turnover.
        </p>
      </div>
    </div>
  );
}
