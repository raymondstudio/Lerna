"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  Copy,
  Check,
  MessageCircle,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Shield,
  Receipt,
} from "lucide-react";

type Plan = "pro" | "premium";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPlan?: Plan;
}

const PLANS = {
  pro: {
    name: "Pro",
    price: "₦5,200",
    period: "/month",
  },
  premium: {
    name: "Premium",
    price: "₦9,900",
    period: "/month",
  },
} as const;

const ACCOUNT_NUMBER = "7064019926";
const BANK_NAME = "Moniepoint MFB";
const WHATSAPP_NUMBER = "+2348031611333";

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#dcd8ce] bg-white px-3 py-1 text-xs font-medium text-[#141413] transition-all hover:border-[#0d5c4d] active:scale-95"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#0d5c4d]" />
          <span className="font-medium text-[#0d5c4d]">Copied!</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-[#5c5b57]" />
          <span>{label ?? "Copy"}</span>
        </>
      )}
    </button>
  );
}

export function PaymentModal({ isOpen, onClose, defaultPlan = "pro" }: PaymentModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<Plan>(defaultPlan);
  const [step, setStep] = useState<1 | 2>(1);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    queueMicrotask(() => {
      setSelectedPlan(defaultPlan);
    });
  }, [defaultPlan]);

  useEffect(() => {
    if (isOpen) {
      queueMicrotask(() => {
        setStep(1);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const plan = PLANS[selectedPlan];
  const waMessage = encodeURIComponent(
    `Hi! I just made a transfer for Lerna AI ${plan.name} (${plan.price}/mo). Here is my payment receipt screenshot.`
  );
  const waLink = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${waMessage}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="payment-backdrop"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-50 bg-[#141413]/28 backdrop-blur-[6px]"
            onClick={onClose}
          />

          <motion.div
            key="payment-modal"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#e5e2da] bg-white text-[#141413] shadow-[0_28px_70px_-18px_rgba(20,20,19,0.22)]">
              <div className="flex items-center justify-between border-b border-[#efece6] bg-[#faf9f5] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eaf4f1] text-[#0d5c4d]">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-semibold text-[#141413]">
                      Upgrade to {plan.name}
                    </h2>
                    <p className="text-[11px] text-[#5c5b57]">
                      Step {step} of 2: {step === 1 ? "Make Bank Transfer" : "Verify & Activate"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="mr-2 flex items-center gap-1.5">
                    <span
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        step === 1 ? "w-5 bg-[#0d5c4d]" : "w-1.5 bg-[#0d5c4d]/40"
                      }`}
                    />
                    <span
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        step === 2 ? "w-5 bg-[#0d5c4d]" : "w-1.5 bg-[#dcd8ce]"
                      }`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close payment modal"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#5c5b57] hover:bg-[#efece6] hover:text-[#141413] transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="p-5">
                <AnimatePresence mode="wait">
                  {step === 1 ? (
                    <motion.div
                      key="step-1"
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                      transition={{ duration: reduceMotion ? 0 : 0.18 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#e5e2da] bg-[#f7f6f2] p-1">
                        {(["pro", "premium"] as Plan[]).map((p) => {
                          const isSelected = selectedPlan === p;
                          const pl = PLANS[p];
                          return (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setSelectedPlan(p)}
                              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                                isSelected
                                  ? "bg-white text-[#0d5c4d] border border-[#cfe5dd] shadow-sm"
                                  : "text-[#5c5b57] hover:text-[#141413]"
                              }`}
                            >
                              <span className="font-semibold">{pl.name}</span>
                              <span className="font-mono font-bold">{pl.price}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-3 rounded-2xl border border-[#e5e2da] bg-[#faf9f5] p-4">
                        <div className="flex items-center justify-between border-b border-[#efece6] pb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c5b57]">
                            Bank Transfer Details
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e2da] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#141413]">
                            <Image
                              src="/logos/m-logo.jpeg"
                              alt="Moniepoint"
                              width={14}
                              height={14}
                              className="rounded-full object-cover"
                            />
                            Moniepoint MFB
                          </span>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-[#cfe5dd] bg-[#eaf4f1] px-3.5 py-2.5">
                          <div>
                            <p className="text-[10px] font-medium uppercase tracking-wider text-[#0d5c4d]">
                              Amount to pay
                            </p>
                            <p className="font-mono text-xl font-bold tracking-tight text-[#141413]">
                              {plan.price}
                            </p>
                          </div>
                          <CopyButton
                            text={plan.price.replace("₦", "").replace(",", "")}
                            label="Copy"
                          />
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-[#e5e2da] bg-white px-3.5 py-2.5">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-[#73716b]">
                              Account Number
                            </p>
                            <p className="font-mono text-base font-bold tracking-wider text-[#141413]">
                              {ACCOUNT_NUMBER}
                            </p>
                          </div>
                          <CopyButton text={ACCOUNT_NUMBER} label="Copy" />
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-[#e5e2da] bg-white px-3.5 py-2.5">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-[#73716b]">Bank</p>
                            <div className="mt-1 flex items-center gap-2">
                              <div className="relative h-5 w-5 shrink-0 overflow-hidden rounded-md border border-[#e5e2da]">
                                <Image
                                  src="/logos/m-logo.jpeg"
                                  alt="Moniepoint"
                                  width={20}
                                  height={20}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <p className="text-sm font-semibold text-[#141413]">{BANK_NAME}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                        <Receipt className="h-4 w-4 shrink-0 text-amber-600" />
                        <span>Please save a screenshot of your transfer receipt before continuing.</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white btn-tactile-brand transition-all"
                      >
                        I have made the transfer
                        <ArrowRight className="h-4 w-4" />
                      </button>

                      <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-[#73716b]">
                        <span className="flex items-center gap-1">
                          <Shield className="h-3 w-3 text-[#0d5c4d]" /> Secure payment
                        </span>
                        <span className="h-2.5 w-px bg-[#dcd8ce]" />
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#0d5c4d]" /> Fast verification
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="step-2"
                      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 12 }}
                      transition={{ duration: reduceMotion ? 0 : 0.18 }}
                      className="space-y-4"
                    >
                      <div className="rounded-2xl border border-[#cfe5dd] bg-[#eaf4f1] p-4 text-center">
                        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0d5c4d]">
                          <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-sm font-semibold text-[#141413]">Almost there!</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#454440]">
                          Send your payment screenshot to our official WhatsApp line to activate your{" "}
                          <span className="font-semibold text-[#0d5c4d]">{plan.name}</span> membership.
                        </p>
                      </div>

                      <div className="space-y-3 rounded-2xl border border-[#e5e2da] bg-[#faf9f5] p-4">
                        <div className="flex items-center justify-between border-b border-[#efece6] pb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5c5b57]">
                            Send Receipt To
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#0d5c4d]">
                            <MessageCircle className="h-3 w-3" /> WhatsApp
                          </span>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-[#e5e2da] bg-white px-3.5 py-2.5">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-[#73716b]">Number</p>
                            <p className="font-mono text-sm font-bold text-[#141413]">{WHATSAPP_NUMBER}</p>
                          </div>
                          <CopyButton text={WHATSAPP_NUMBER} label="Copy" />
                        </div>

                        <ul className="space-y-1.5 pt-1 text-[11px] text-[#5c5b57]">
                          <li className="flex items-start gap-1.5">
                            <span className="font-bold text-[#0d5c4d]">•</span>
                            <span>Attach your transfer receipt or transaction screenshot</span>
                          </li>
                          <li className="flex items-start gap-1.5">
                            <span className="font-bold text-[#0d5c4d]">•</span>
                            <span>Include your registered Lerna email address</span>
                          </li>
                          <li className="flex items-start gap-1.5">
                            <span className="font-bold text-[#0d5c4d]">•</span>
                            <span>Your account will be upgraded promptly upon review</span>
                          </li>
                        </ul>
                      </div>

                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#15803d] py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#166534] active:scale-[0.98]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Open WhatsApp to Send Receipt
                      </a>

                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="flex w-full items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#5c5b57] hover:text-[#141413] transition-colors"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to transfer details
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
