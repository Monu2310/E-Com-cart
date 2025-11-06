import React, { useState } from 'react';

export default function Checkout({ onSubmit }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({ name, email });
      setName('');
      setEmail('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="checkout">
      <label>
        Name
        <input value={name} onChange={e => setName(e.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      </label>
      <button type="submit" disabled={busy}>{busy ? 'Processing…' : 'Checkout'}</button>
      <div className="muted small">Mock checkout only. No real payments.</div>
    </form>
  );
}
