import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CurrencyCode } from '../types/tours';

import { USD_TO_JMD_RATE } from "../deposit";
const CURRENCY_STORAGE_KEY = 'prezzi_tours_currency_v1';

interface FormatPriceOptions {
  includeCode?: boolean;
}

interface CurrencyContextValue {
  currency: CurrencyCode;
  exchangeRate: number;
  setCurrency: (currency: CurrencyCode) => void;
  toggleCurrency: () => void;
  convertPrice: (usdAmount: number) => number;
  formatPrice: (usdAmount: number, options?: FormatPriceOptions) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      return saved === 'JMD' || saved === 'USD' ? saved : 'USD';
    } catch {
      return 'USD';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // ignore storage errors
    }
  }, [currency]);

  const toggleCurrency = useCallback(() => {
    setCurrency((prev) => (prev === 'USD' ? 'JMD' : 'USD'));
  }, []);

  const convertPrice = useCallback(
    (usdAmount: number) => {
      if (currency === 'JMD') {
        return Math.round(usdAmount * USD_TO_JMD_RATE * 100) / 100;
      }
      return Math.round(usdAmount * 100) / 100;
    },
    [currency]
  );

  const formatPrice = useCallback(
    (usdAmount: number, options?: FormatPriceOptions) => {
      const converted = convertPrice(usdAmount);
      const formattedNumber = converted.toLocaleString('en-US');
      const prefix = currency === 'JMD' ? 'J$' : '$';
      const suffix = options?.includeCode ? ` ${currency}` : '';
      return `${prefix}${formattedNumber}${suffix}`;
    },
    [currency, convertPrice]
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      exchangeRate: USD_TO_JMD_RATE,
      setCurrency,
      toggleCurrency,
      convertPrice,
      formatPrice,
    }),
    [currency, toggleCurrency, convertPrice, formatPrice]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrency = (): CurrencyContextValue => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
};
