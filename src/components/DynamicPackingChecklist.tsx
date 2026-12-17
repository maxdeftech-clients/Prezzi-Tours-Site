import { Checkbox } from './ui/checkbox';
import { FileText } from './ui/file-text-icon';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './ui/card';

import { Input } from './ui/input';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  Backpack,
  Building2,
  Camera,
  Check,
  Copy,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { Tour } from '../types/tours';

export interface PackingChecklistItem {
  id: string;
  label: string;
  reason: string;
  sourceLabel: string;
  isCustom?: boolean;
}

export interface PackingSnapshotItem {
  label: string;
  reason: string;
  sourceLabel: string;
  checked: boolean;
}

interface DynamicPackingChecklistProps {
  tour: Tour;
  selectedPort: string;
  adults: number;
  childrenCount: number;
  underFiveCount: number;
  onSnapshotChange?: (items: PackingSnapshotItem[]) => void;
  onOpenPdfPreview?: () => void;
}

interface PersistedChecklistState {
  checkedIds: string[];
  customItems: { id: string; label: string }[];
  arrivalMode: 'cruise' | 'resort';
  extraSunCare: boolean;
  photoGear: boolean;
}

const STORAGE_PREFIX = 'prezzi_tours_packing_v1_';

const dedupeItems = (items: PackingChecklistItem[]): PackingChecklistItem[] => {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.label.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const buildGeneratedItems = (
  tour: Tour,
  selectedPort: string,
  adults: number,
  childrenCount: number,
  underFiveCount: number,
  arrivalMode: 'cruise' | 'resort',
  extraSunCare: boolean,
  photoGear: boolean,
): PackingChecklistItem[] => {
  const items: PackingChecklistItem[] = [];
  const totalGuests = adults + childrenCount + underFiveCount;

  // 1. Tour-specific curated items from toursData
  tour.whatToBring.forEach((raw, idx) => {
    items.push({
      id: `base-${tour.id}-${idx}`,
      label: raw,
      reason: `Recommended for ${tour.title}`,
      sourceLabel: 'Essential',
    });
  });

  // 2. Activity-specific personalized recommendations
  if (tour.id === 'dunns-river-falls' || tour.id === 'blue-hole-secret-falls') {
    items.push(
      {
        id: 'gear-water-shoes',
        label: 'Rubber grip water shoes',
        reason: 'Protects feet on wet terraced limestone rocks',
        sourceLabel: 'Waterfall Gear',
      },
      {
        id: 'gear-dry-clothes',
        label: 'Dry change of clothes & microfiber towel',
        reason: 'Keeps you comfortable in the AC van on the ride back',
        sourceLabel: 'Waterfall Gear',
      },
      {
        id: 'gear-waterproof-pouch',
        label: 'Waterproof floating phone lanyard',
        reason: 'Hands free protection while climbing cascades or jumping pools',
        sourceLabel: 'Waterfall Gear',
      },
      {
        id: 'gear-small-cash',
        label: 'Small USD bills ($5, $20) for lockers & tips',
        reason: 'Convenient for park lockers, water shoe rental & guides',
        sourceLabel: 'Park Tip',
      },
    );
  } else if (tour.id === 'bamboo-river-rafting') {
    items.push(
      {
        id: 'gear-raft-wear',
        label: 'Light swimwear or quick dry shorts',
        reason: 'Ideal for foot massage stops & dipping into calm river eddies',
        sourceLabel: 'River Gear',
      },
      {
        id: 'gear-raft-sun',
        label: 'Reef safe sunscreen & polarized sunglasses',
        reason: 'Soft shade filters through bamboo canopy over reflective water',
        sourceLabel: 'Sun Care',
      },
      {
        id: 'gear-raft-cash',
        label: 'Small cash for limestone massage or coconut stop',
        reason: 'Optional riverside artisan craft and fresh jelly coconut vendors',
        sourceLabel: 'River Tip',
      },
    );
  } else if (tour.category === 'marine' || tour.id === 'jet-car-jamaica') {
    items.push(
      {
        id: 'gear-reef-sunscreen',
        label: 'Reef safe SPF 50+ sunscreen',
        reason: 'Protects skin on open ocean decks without harming coral reefs',
        sourceLabel: 'Marine Gear',
      },
      {
        id: 'gear-eyewear-strap',
        label: 'Sunglasses with retainer strap & quick dry towel',
        reason: 'Prevents frames from slipping off during boat rides or waves',
        sourceLabel: 'Marine Gear',
      },
    );

    if (tour.id === 'catamaran-snorkelling' || tour.id === 'dolphin-cove') {
      items.push({
        id: 'gear-motion-bands',
        label: 'Motion sickness bands or non drowsy tablets',
        reason: 'Helpful insurance if coastal swells pick up offshore',
        sourceLabel: 'Boat Comfort',
      });
    }
    if (tour.id === 'horseback-riding-swim') {
      items.push({
        id: 'gear-saddle-shorts',
        label: 'Longer swim shorts or leggings + water shoes',
        reason: 'Prevents saddle rub before riding into the Caribbean surf',
        sourceLabel: 'Ride Gear',
      });
    }
  } else if (tour.category === 'thrill') {
    items.push(
      {
        id: 'gear-closed-shoes',
        label: 'Closed toe sneakers (no flip flops)',
        reason: 'Required for safe foot control on ATV pegs, pedals & trails',
        sourceLabel: 'Safety Rule',
      },
      {
        id: 'gear-bandana',
        label: 'Bandana / buff & dark trail clothes',
        reason: 'Shields face from red dirt dust or rainforest mud splashes',
        sourceLabel: 'Trail Gear',
      },
    );
  } else if (tour.category === 'culture') {
    items.push(
      {
        id: 'gear-walking-shoes',
        label: 'Breathable walking sneakers & light cotton wear',
        reason: 'Keeps you cool exploring estates, mountain trails, or museums',
        sourceLabel: 'Heritage Gear',
      },
      {
        id: 'gear-water-bottle',
        label: 'Refillable insulated water bottle',
        reason: 'Stay hydrated during guided walking tours',
        sourceLabel: 'Comfort',
      },
    );
  } else if (tour.category === 'nightlife') {
    items.push({
      id: 'gear-repellent',
      label: 'Deet free tropical insect repellent',
      reason: 'Useful near coastal lagoons and open air evening venues',
      sourceLabel: 'Evening Gear',
    });
    if (tour.id === 'mystic-luminous-lagoon') {
      items.push({
        id: 'gear-lagoon-towel',
        label: 'Dark swimwear & warm towel for evening swim',
        reason: 'Lagoon breeze feels cool once you step back onto the dock',
        sourceLabel: 'Lagoon Gear',
      });
    }
  }

  // 3. Party size & child-aware personalization
  if (childrenCount > 0 || underFiveCount > 0) {
    items.push(
      {
        id: 'party-kids-sun',
        label: `Kids’ UV rashguard, gentle sunscreen & dry spare outfit (${
          childrenCount + underFiveCount
        } child${childrenCount + underFiveCount > 1 ? 'ren' : ''})`,
        reason: 'Children cool down quickly after water or breeze exposure',
        sourceLabel: 'Family Gear',
      },
      {
        id: 'party-kids-snacks',
        label: 'Kid friendly snacks & spill proof water cup',
        reason: 'Great between hotel/port pickup and activity check in',
        sourceLabel: 'Family Gear',
      },
    );
  }

  if (totalGuests >= 4) {
    items.push({
      id: 'party-group-drybag',
      label: '10L, 20L shared waterproof dry bag',
      reason: `Keeps phones, towels & passes dry for your group of ${totalGuests}`,
      sourceLabel: 'Group Pack',
    });
  }

  // 4. Port / Transfer duration context
  const isCrossRegionTransfer =
    tour.durationHours >= 4.5 ||
    (selectedPort === 'montego-bay' &&
      (tour.id === 'dunns-river-falls' ||
        tour.id === 'blue-hole-secret-falls' ||
        tour.id === 'nine-miles-bob-marley')) ||
    tour.id === 'bob-marley-museum';

  if (isCrossRegionTransfer) {
    items.push({
      id: 'transfer-layer',
      label: 'Light pullover or zip hoodie for AC transfer',
      reason: 'Private van air conditioning can feel crisp after warm coastal sun',
      sourceLabel: 'Transfer Comfort',
    });
  }

  // 5. Arrival Mode personalization
  if (arrivalMode === 'cruise') {
    items.push({
      id: 'arrival-cruise-id',
      label: 'Cruise Sail & Sign card + government photo ID',
      reason: 'Required to re enter the cruise terminal security gate on return',
      sourceLabel: 'Cruise Port',
    });
  } else {
    items.push({
      id: 'arrival-resort-key',
      label: 'Resort room key & beach towel card',
      reason: 'Grab complimentary resort pool towels before lobby pickup',
      sourceLabel: 'Resort Pickup',
    });
  }

  // 6. Optional Traveler Preferences
  if (extraSunCare) {
    items.push({
      id: 'pref-sun-hat',
      label: 'Wide brim sun hat, SPF lip balm & electrolyte packets',
      reason: 'Extra sun protection during midday Jamaican UV peaks',
      sourceLabel: 'Sun Preference',
    });
  }

  if (photoGear) {
    items.push({
      id: 'pref-photo-power',
      label: 'Fully charged portable power bank & wrist strap',
      reason: 'Video and GPS drain batteries quickly on full day outings',
      sourceLabel: 'Photo Gear',
    });
  }

  return dedupeItems(items);
};

export const DynamicPackingChecklist: React.FC<DynamicPackingChecklistProps> = ({
  tour,
  selectedPort,
  adults,
  childrenCount,
  underFiveCount,
  onSnapshotChange,
  onOpenPdfPreview,
}) => {
  const storageKey = `${STORAGE_PREFIX}${tour.id}`;

  const [savedState, setSavedState] = useState<PersistedChecklistState>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedChecklistState>;
        return {
          checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : [],
          customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
          arrivalMode: parsed.arrivalMode === 'resort' ? 'resort' : 'cruise',
          extraSunCare: Boolean(parsed.extraSunCare),
          photoGear: Boolean(parsed.photoGear),
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      checkedIds: [],
      customItems: [],
      arrivalMode: 'cruise',
      extraSunCare: false,
      photoGear: false,
    };
  });

  const [newItemText, setNewItemText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedState));
    } catch {
      // ignore storage errors
    }
  }, [storageKey, savedState]);

  const checklistItems = useMemo(() => {
    const generated = buildGeneratedItems(
      tour,
      selectedPort,
      adults,
      childrenCount,
      underFiveCount,
      savedState.arrivalMode,
      savedState.extraSunCare,
      savedState.photoGear,
    );
    const custom: PackingChecklistItem[] = savedState.customItems.map((c) => ({
      id: c.id,
      label: c.label,
      reason: 'Added to your personal packing list',
      sourceLabel: 'Personal',
      isCustom: true,
    }));
    return [...generated, ...custom];
  }, [
    tour,
    selectedPort,
    adults,
    childrenCount,
    underFiveCount,
    savedState.arrivalMode,
    savedState.extraSunCare,
    savedState.photoGear,
    savedState.customItems,
  ]);

  const checkedSet = useMemo(() => new Set(savedState.checkedIds), [savedState.checkedIds]);
  const packedCount = checklistItems.filter((item) => checkedSet.has(item.id)).length;
  const totalCount = checklistItems.length;
  const progressPct = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  useEffect(() => {
    if (!onSnapshotChange) return;
    onSnapshotChange(
      checklistItems.map((item) => ({
        label: item.label,
        reason: item.reason,
        sourceLabel: item.sourceLabel,
        checked: checkedSet.has(item.id),
      })),
    );
  }, [checklistItems, checkedSet, onSnapshotChange]);

  const toggleItem = (id: string) => {
    setSavedState((prev) => {
      const exists = prev.checkedIds.includes(id);
      return {
        ...prev,
        checkedIds: exists
          ? prev.checkedIds.filter((item) => item !== id)
          : [...prev.checkedIds, id],
      };
    });
  };

  const handleAddCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;
    const customId = `custom-${Date.now()}`;
    setSavedState((prev) => ({
      ...prev,
      customItems: [...prev.customItems, { id: customId, label: trimmed }],
    }));
    setNewItemText('');
  };

  const handleRemoveCustomItem = (id: string) => {
    setSavedState((prev) => ({
      ...prev,
      customItems: prev.customItems.filter((item) => item.id !== id),
      checkedIds: prev.checkedIds.filter((cid) => cid !== id),
    }));
  };

  const handleResetChecked = () => {
    setSavedState((prev) => ({ ...prev, checkedIds: [] }));
  };

  const handleCopyList = () => {
    const lines = [
      `Prezzitours Packing Checklist · ${tour.title}`,
      `Party: ${adults} Adult${adults > 1 ? 's' : ''}${
        childrenCount > 0 ? `, ${childrenCount} Child(ren)` : ''
      }${underFiveCount > 0 ? `, ${underFiveCount} Under 5` : ''} (${
        savedState.arrivalMode === 'cruise' ? 'Cruise Arrival' : 'Resort Pickup'
      })`,
      '',
      ...checklistItems.map(
        (item) => `${checkedSet.has(item.id) ? '[x]' : '[ ]'} ${item.label} · ${item.reason}`,
      ),
    ];
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Card aria-labelledby="packing-checklist-heading">
      <CardContent className="space-y-5">
        {/* Header & Progress */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#00843d]">
              <Backpack className="w-4 h-4" />
              <span>Personalized Excursion Packing Checklist</span>
            </div>
            <h3 id="packing-checklist-heading" className="text-xl font-bold text-[#151a16]">
              What to Pack for {tour.title}
            </h3>
            <p className="text-xs text-[#505b52] tabular-nums">
              Tailored for {adults} adult{adults > 1 ? 's' : ''}
              {childrenCount > 0 ? `, ${childrenCount} child${childrenCount > 1 ? 'ren' : ''}` : ''}
              {underFiveCount > 0 ? `, ${underFiveCount} under 5` : ''} ·{' '}
              {savedState.arrivalMode === 'cruise' ? 'Cruise Ship Gate' : 'Resort Lobby'} pickup
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            {onOpenPdfPreview && (
              <Button
                variant="ghost"
                size="auto"
                type="button"
                onClick={onOpenPdfPreview}
                className="px-3 py-1.5 text-xs font-bold prezzi-primary rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileText animateOnHover size={16} className="w-3.5 h-3.5" />
                <span>Preview &amp; Export PDF</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="auto"
              type="button"
              onClick={handleCopyList}
              className="px-3 py-1.5 text-xs font-semibold text-[#00843d] bg-white hover:bg-[#e0f2d9] border border-[#00843d]/20 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy List'}</span>
            </Button>
            {packedCount > 0 && (
              <Button
                variant="ghost"
                size="auto"
                type="button"
                onClick={handleResetChecked}
                className="px-3 py-1.5 text-xs font-semibold text-[#505b52] bg-white hover:bg-[#cfe0ca]/60 border border-[#cfe0ca] rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Uncheck All</span>
              </Button>
            )}
          </div>
        </div>

        {/* Personalization Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Arrival type for packing items"
            className="inline-flex flex-wrap items-center p-1 bg-white rounded-xl border border-[#00843d]/10"
          >
            <Button
              variant="ghost"
              size="auto"
              type="button"
              onClick={() => setSavedState((p) => ({ ...p, arrivalMode: 'cruise' }))}
              aria-pressed={savedState.arrivalMode === 'cruise'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                savedState.arrivalMode === 'cruise'
                  ? 'bg-[var(--pt-ink)] text-white'
                  : 'text-[#505b52] hover:text-[#151a16]'
              }`}
            >
              <Anchor className="w-3.5 h-3.5" />
              <span>Cruise Guest</span>
            </Button>
            <Button
              variant="ghost"
              size="auto"
              type="button"
              onClick={() => setSavedState((p) => ({ ...p, arrivalMode: 'resort' }))}
              aria-pressed={savedState.arrivalMode === 'resort'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                savedState.arrivalMode === 'resort'
                  ? 'bg-[var(--pt-ink)] text-white'
                  : 'text-[#505b52] hover:text-[#151a16]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Resort Guest</span>
            </Button>
          </div>

          <Button
            variant="ghost"
            size="auto"
            type="button"
            onClick={() => setSavedState((p) => ({ ...p, extraSunCare: !p.extraSunCare }))}
            aria-pressed={savedState.extraSunCare}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              savedState.extraSunCare
                ? 'bg-[#f5efd9] border-[#f4cf24] text-[#695200]'
                : 'bg-white border-[#00843d]/10 text-[#3f5445] hover:bg-[#e0f2d9]'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Extra Sun Care</span>
          </Button>

          <Button
            variant="ghost"
            size="auto"
            type="button"
            onClick={() => setSavedState((p) => ({ ...p, photoGear: !p.photoGear }))}
            aria-pressed={savedState.photoGear}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              savedState.photoGear
                ? 'bg-[#e0f2d9] border-[#00843d] text-[#063b21]'
                : 'bg-white border-[#00843d]/10 text-[#3f5445] hover:bg-[#e0f2d9]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Photo &amp; Power</span>
          </Button>
        </div>

        {/* Packing Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
            <span className="text-[#3f5445]">Packing Progress</span>
            <span className="text-[#00843d] font-mono">
              {packedCount} / {totalCount} packed ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white overflow-hidden border border-[#00843d]/10">
            <div
              className="h-full bg-[#00843d] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Checklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {checklistItems.map((item) => {
            const isChecked = checkedSet.has(item.id);
            return (
              <div
                key={item.id}
                className={`p-3 rounded-xl border transition-colors flex items-start gap-3 ${
                  isChecked
                    ? 'bg-[#e0f2d9]/75 border-[#00843d]/30'
                    : 'bg-white border-[#00843d]/10 hover:border-[#00843d]/25'
                }`}
              >
                <Checkbox
                  className="mt-1"
                  aria-label={item.label}
                  checked={isChecked}
                  onCheckedChange={() => toggleItem(item.id)}
                />

                <div
                  onClick={() => toggleItem(item.id)}
                  className="flex-1 min-w-0 cursor-pointer space-y-0.5"
                >
                  <p
                    className={`text-sm font-semibold leading-snug ${
                      isChecked ? 'line-through text-[#505b52]' : 'text-[#151a16]'
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="text-[11px] text-[#505b52] leading-snug">
                    <span className="font-semibold text-[#00843d]">{item.sourceLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.reason}</span>
                  </p>
                </div>

                {item.isCustom && (
                  <Button
                    variant="ghost"
                    size="auto"
                    type="button"
                    aria-label={`Remove ${item.label}`}
                    onClick={() => handleRemoveCustomItem(item.id)}
                    className="p-1 text-[#657567] hover:text-[#BA1A1A] rounded cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Custom Item Row */}
        <form onSubmit={handleAddCustomItem} className="flex flex-col sm:flex-row gap-2 pt-1">
          <Input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Add a personal item (e.g., prescription snorkel mask, GoPro)..."
            aria-label="Add custom packing item"
            className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
          />
          <Button
            variant="ghost"
            size="auto"
            type="submit"
            className="px-4 py-2 text-xs font-bold prezzi-primary rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
