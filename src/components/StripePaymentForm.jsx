import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

// ── Inner form ────────────────────────────────────────────────────────────────
function CheckoutForm({ onSuccess, onError, total }) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setMsg('');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (error) {
      setMsg(error.message);
      onError?.(error.message);
      setPaying(false);
    } else if (paymentIntent?.status === 'succeeded') {
      onSuccess?.(paymentIntent.id);
    } else {
      setMsg('Pago pendiente. Intenta de nuevo.');
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: 24 }}>
        <PaymentElement options={{ layout: 'tabs' }} />
      </div>
      {msg && (
        <p style={{ color: 'var(--red-full)', fontSize: 13, marginBottom: 16 }}>
          ⚠ {msg}
        </p>
      )}
      <button
        type="submit"
        className="btn-primary full-width"
        disabled={!stripe || paying}
        style={{ fontSize: 16, padding: '16px' }}
      >
        {paying ? 'Procesando…' : `Pagar ahora — $${(total).toFixed(2)} AUD`}
      </button>
      <p style={{ fontSize: 11, textAlign: 'center', opacity: 0.5, marginTop: 8 }}>
        🔒 Pago seguro procesado por Stripe · No almacenamos datos de tarjetas
      </p>
    </form>
  );
}

// ── Wrapper with Elements provider ───────────────────────────────────────────
export default function StripePaymentForm({ clientSecret, total, onSuccess, onError }) {
  if (!clientSecret) return null;

  const appearance = {
    theme: 'flat',
    variables: {
      colorPrimary: '#c8a96e',
      colorBackground: '#ffffff',
      colorText: '#1a1a1a',
      colorDanger: '#df1b41',
      fontFamily: '"Inter", system-ui, sans-serif',
      borderRadius: '8px',
      spacingUnit: '4px',
    },
    rules: {
      '.Input': {
        border: '1.5px solid #e0d8d0',
        padding: '12px',
      },
      '.Input:focus': {
        border: '1.5px solid #c8a96e',
        boxShadow: '0 0 0 3px rgba(200,169,110,0.15)',
      },
      '.Label': {
        fontSize: '12px',
        fontWeight: '500',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        color: '#666',
      },
      '.Tab': {
        border: '1.5px solid #e0d8d0',
        borderRadius: '8px',
      },
      '.Tab--selected': {
        border: '1.5px solid #c8a96e',
      },
    },
  };

  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
      <CheckoutForm onSuccess={onSuccess} onError={onError} total={total} />
    </Elements>
  );
}
