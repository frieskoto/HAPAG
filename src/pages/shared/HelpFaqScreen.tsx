export function HelpFaqScreen() {
  const faqs = [
    {
      q: 'Who picks the organization that receives a donation?',
      a: 'The organization does. Every posted offer is broadcast to all verified organizations in range, and each organization sees the offers ranked against its own storage, free capacity, distance and collection deadline. The first organization to accept reserves the donation for pickup.',
    },
    {
      q: 'What food items are prohibited on HAPAG?',
      a: 'Expired food, spoiled/unsealed items, food left outside safe temperature zones, and unverified home-cooked items without safety clearance are strictly blocked.',
    },
    {
      q: 'How is address privacy protected?',
      a: 'Public discovery views only display barangay/city zones. Exact street pickup addresses are unlocked solely for the matched recipient organization and assigned delivery volunteer.',
    },
  ];
  return (
    <div className="space-y-3 max-w-2xl">
      <h2 className="text-lg font-extrabold text-[#1E3A5F]">Help, Food Safety & FAQs</h2>
      {faqs.map((f, idx) => (
        <div key={idx} className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0]">
          <h3 className="text-xs font-extrabold text-[#1E3A5F] mb-1">{f.q}</h3>
          <p className="text-[11px] text-slate-600 leading-relaxed">{f.a}</p>
        </div>
      ))}
      <div className="p-3.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
        <p className="text-[10.5px] leading-relaxed text-[#64748B]">
          <span className="font-semibold text-[#1E3A5F]">Demo & food safety notice.</span> Sample
          establishments and NGOs shown are fictional demonstration entities. HAPAG facilitates matching in
          alignment with Philippine food safety guidance and does not guarantee food safety; donors and
          receiving organizations must verify food condition upon turnover.
        </p>
      </div>
    </div>
  );
}
