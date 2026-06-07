import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, QrCode, CheckCircle } from "lucide-react";
import { money, toAmount } from "../../utils/finance.js";

export default function PaymentModal({ open, onClose, fee, studentName, onPay }) {
  const [method, setMethod] = useState("upi");
  const [step, setStep] = useState("form");
  const [processing, setProcessing] = useState(false);
  const pending = Math.max(toAmount(fee?.total) - toAmount(fee?.paid), 0);

  if (!open || !fee) return null;

  const submit = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1400));
    onPay?.({ amount: pending, method });
    setStep("success");
    setProcessing(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div className="modal-card payment-modal" onClick={(e) => e.stopPropagation()} initial={{ scale: 0.95 }} animate={{ scale: 1 }}>
        <AnimatePresence mode="wait">
          {step === "form" ? (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="eyebrow">Secure Payment Gateway (Demo)</p>
              <h2>{fee.label}</h2>
              <p className="muted">Paying as <b>{studentName}</b></p>
              <div className="payment-amount-box">
                <span>Amount Due</span>
                <strong>{money(pending)}</strong>
              </div>
              <div className="payment-methods">
                <button type="button" className={method === "upi" ? "active" : ""} onClick={() => setMethod("upi")}>
                  <QrCode size={18} /> UPI / QR
                </button>
                <button type="button" className={method === "card" ? "active" : ""} onClick={() => setMethod("card")}>
                  <CreditCard size={18} /> Card
                </button>
                <button type="button" className={method === "netbanking" ? "active" : ""} onClick={() => setMethod("netbanking")}>
                  Net Banking
                </button>
                <button type="button" className={method === "cash" ? "active" : ""} onClick={() => setMethod("cash")}>
                  Cash
                </button>
              </div>
              {method === "upi" && (
                <div className="qr-demo">
                  <div className="qr-box">QR</div>
                  <p className="muted">Scan with any UPI app · necfinance@upi</p>
                </div>
              )}
              {method === "card" && (
                <div className="card-form">
                  <input placeholder="Card Number" defaultValue="4111 1111 1111 1111" readOnly />
                  <div className="card-row">
                    <input placeholder="MM/YY" defaultValue="12/28" readOnly />
                    <input placeholder="CVV" defaultValue="123" readOnly />
                  </div>
                </div>
              )}
              {method === "netbanking" && <p className="muted">Demo bank gateway selected. Receipt will be generated after confirmation.</p>}
              {method === "cash" && <p className="muted">Cash counter payment selected. Receipt will be generated after confirmation.</p>}
              <button type="button" className={`glow-btn full ${processing ? "btn-loading" : ""}`} onClick={submit} disabled={processing || pending <= 0}>
                {processing ? "Processing..." : `Pay ${money(pending)}`}
              </button>
            </motion.div>
          ) : (
            <motion.div key="success" className="payment-success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <CheckCircle size={56} color="#16a34a" />
              <h2>Payment Successful!</h2>
              <p>Your {fee.label} payment of {money(pending)} has been recorded.</p>
              <button type="button" className="glow-btn" onClick={onClose}>Done</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
