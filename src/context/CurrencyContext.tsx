import React, { createContext, useContext, useState } from 'react';

type Currency = 'CZK' | 'EUR';

interface CurrencyContextType {
    currency: Currency;
    setCurrency: (currency: Currency) => void;
    formatPrice: (priceStr: string) => string;
    exchangeRate: number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currency, setCurrencyState] = useState<Currency>(() => {
        const saved = localStorage.getItem('preferred_currency');
        return (saved as Currency) || 'CZK';
    });

    const exchangeRate = 25.2; // Fixed exchange rate for demo, could be fetched from API later

    const setCurrency = (c: Currency) => {
        setCurrencyState(c);
        localStorage.setItem('preferred_currency', c);
    };

    const formatPrice = (priceStr: string) => {
        // Remove non-numeric characters except space (kč)
        const numericPart = parseInt(priceStr.replace(/[^0-9]/g, ''));

        if (isNaN(numericPart)) return priceStr;

        if (currency === 'EUR') {
            const eurPrice = Math.round(numericPart / exchangeRate);
            return `€${eurPrice.toLocaleString('cs-CZ')}`;
        }

        return `${numericPart.toLocaleString('cs-CZ')} Kč`;
    };

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, exchangeRate }}>
            {children}
        </CurrencyContext.Provider>
    );
};

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (!context) {
        throw new Error('useCurrency must be used within a CurrencyProvider');
    }
    return context;
};
