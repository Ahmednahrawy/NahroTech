import React, {createContext, useCallback, useContext, useState} from 'react';

export interface QuickOrderTarget {
  kind: 'product' | 'service' | 'general';
  slug?: string;
  title?: string;
  priceLabel?: string;
  whatsappMessage?: string;
}

interface OrderModalContextValue {
  target: QuickOrderTarget | null;
  openQuickOrder: (next?: QuickOrderTarget) => void;
  closeQuickOrder: () => void;
}

const OrderModalContext = createContext<OrderModalContextValue>({
  target: null,
  openQuickOrder: () => {},
  closeQuickOrder: () => {},
});

export function OrderModalProvider({children}: {children: React.ReactNode}) {
  const [target, setTarget] = useState<QuickOrderTarget | null>(null);

  const openQuickOrder = useCallback((next?: QuickOrderTarget) => {
    setTarget(next ?? {kind: 'general'});
  }, []);

  const closeQuickOrder = useCallback(() => {
    setTarget(null);
  }, []);

  return (
    <OrderModalContext.Provider value={{target, openQuickOrder, closeQuickOrder}}>
      {children}
    </OrderModalContext.Provider>
  );
}

export function useOrderModal(): OrderModalContextValue {
  return useContext(OrderModalContext);
}
