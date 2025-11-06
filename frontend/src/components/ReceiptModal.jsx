import React from 'react';
import { formatINR } from '../utils/currency.js';

export default function ReceiptModal({ receipt, onClose }) {
  if (!receipt) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Receipt</h3>
        <div className="muted">{new Date(receipt.timestamp).toLocaleString()}</div>
        <div className="row"><strong>Name:</strong> <span>{receipt.name}</span></div>
        <div className="row"><strong>Email:</strong> <span>{receipt.email}</span></div>
        <div className="row"><strong>Items:</strong> <span>{receipt.items}</span></div>
  <div className="total">Total Paid: {formatINR(receipt.total)}</div>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
