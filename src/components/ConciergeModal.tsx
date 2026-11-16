import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Phone, Send, X } from 'lucide-react';
import {
  PORT_HUBS,
  TOURS,
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_NUMBER_E164,
} from '../data/toursData';

interface ConciergeModalProps {
  isOpen: boolean;
  prefilledTour?: string;
  onClose: () => void;
}

const TOPICS = [
  'Price Inquiry (Horseback / Jet Car / Dolphin Cove)',
  'Custom Activity Combo Quote',
  'Nightlife & VIP Transport',
  'Cruise Pier Pickup Timing',
];

export const ConciergeModal: React.FC<ConciergeModalProps> = ({
  isOpen,
  prefilledTour,
  onClose,
}) => {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [port, setPort] = useState(PORT_HUBS[0].name);
  const [tourName, setTourName] = useState(prefilledTour || TOURS[0].title);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (prefilledTour) {
      setTourName(prefilledTour);
    }
  }, [prefilledTour]);

  if (!isOpen) return null;

  const directWhatsAppUrl = `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(
    `Hi Prezzitours! Topic: ${topic} | Port: ${port} | Activity: ${tourName}. ${message}`
  )}`;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatsappNumber.trim() || !message.trim()) return;
    setSent(true);
  };

  const resetAndClose = () => {
    setSent(false);
    setMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Prezzi Tours WhatsApp Concierge"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#005A36]/15 shadow-emerald-high overflow-hidden">
        <div className="px-6 py-4 bg-[#004025] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-[#FFB800]" />
            <div>
              <h2 className="text-base font-bold">Call or WhatsApp Prezzitours</h2>
              <p className="text-xs text-[#A7F3C3] font-mono">{WHATSAPP_NUMBER_DISPLAY} · Montego Bay</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close concierge dialog"
            onClick={resetAndClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-[#E6F5EE] border border-[#005A36]/15">
            <div className="flex items-center gap-2 text-xs font-bold text-[#004025]">
              <Phone className="w-4 h-4 text-[#005A36]" />
              <span>Direct Line: {WHATSAPP_NUMBER_DISPLAY}</span>
            </div>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER_E164}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-[#005A36] text-white text-xs font-bold hover:bg-[#00472A]"
            >
              Open WhatsApp
            </a>
          </div>

          {sent ? (
            <div className="space-y-4 text-center py-3">
              <CheckCircle2 className="w-10 h-10 text-[#005A36] mx-auto" />
              <h3 className="text-lg font-extrabold text-[#111827]">
                Inquiry Ready for Prezzitours
              </h3>
              <p className="text-sm text-[#4B5563] leading-relaxed">
                We logged your message for <span className="font-semibold">{port}</span> (
                {tourName}). You can also open WhatsApp directly below.
              </p>
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 text-sm font-bold text-[#111827] bg-[#FFB800] hover:bg-[#FFBA20] rounded-lg inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Now in WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 px-4 text-sm font-semibold text-[#005A36] border border-[#005A36]/20 rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  What are you inquiring about?
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                        topic === t
                          ? 'bg-[#005A36] text-white'
                          : 'bg-[#F3F4F0] text-[#111827] hover:bg-[#E5E7EB]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Departure Port
                  </label>
                  <select
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005A36]"
                  >
                    {PORT_HUBS.map((h) => (
                      <option key={h.id} value={h.name}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Activity
                  </label>
                  <select
                    value={tourName}
                    onChange={(e) => setTourName(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005A36]"
                  >
                    {TOURS.map((t) => (
                      <option key={t.id} value={t.title}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">
                  Your WhatsApp Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+1 (555) 819-4022"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">
                  Details (Combos, Dates, Group Size)
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share preferred date, resort/ship name, or activities to combine..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#005A36]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 text-sm font-bold text-[#111827] bg-[#FFB800] hover:bg-[#FFBA20] rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Inquiry to Dispatch</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
