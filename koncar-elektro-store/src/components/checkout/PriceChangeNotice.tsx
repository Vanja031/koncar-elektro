'use client';

import { AlertTriangle } from 'lucide-react';
import { formatPrice } from '@/data/homepage';
import { useCart } from '@/context/CartContext';

/**
 * Shown when the shop refused the order because a price changed while the
 * customer was filling in the form. Nothing was ordered; the cart now has the
 * current prices and the customer confirms the new total by submitting again.
 */
export const PriceChangeNotice = ({ className = '' }: { className?: string }) => {
  const { priceNotice, total } = useCart();
  if (!priceNotice) return null;

  return (
    <div className={`checkout-price-notice ${className}`} role="alert" aria-live="assertive">
      <AlertTriangle className="checkout-price-notice-icon" aria-hidden />
      <div>
        <p className="checkout-price-notice-title">Cena se promenila — porudžbina još nije poslata</p>
        <p className="checkout-price-notice-text">
          Dok ste popunjavali podatke, promenila se cena nekih artikala. Ranije prikazan iznos je bio{' '}
          <strong>{formatPrice(priceNotice.previousTotal)}</strong>, a novi iznos je{' '}
          <strong>{formatPrice(total)}</strong>. Proverite pregled porudžbine i kliknite ponovo na
          „Završi porudžbinu“ ako se slažete.
        </p>
      </div>
    </div>
  );
};
