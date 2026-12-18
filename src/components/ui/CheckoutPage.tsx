import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  LockKeyhole,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { showroomConfig } from '../../config/showroomConfig';
import { auth } from '../../lib/firebase';
import { useShowroomStore, type OrderRecord } from '../../store/useShowroomStore';
import { readJsonSafely } from '../../utils/httpResponse';
import { ProductThumbnail } from './ProductThumbnail';

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => {
    open: () => void;
    on: (
      event: string,
      cb: (response: { error?: { description?: string } }) => void
    ) => void;
  };
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as RazorpayWindow).Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const fieldClass =
  'w-full rounded-xl border border-[#133329]/15 bg-white px-4 py-3 text-sm text-[#18221e] outline-none transition placeholder:text-[#18221e]/40 focus:border-[#b9975b] focus:ring-2 focus:ring-[#b9975b]/15';

export function CheckoutPage() {
  const isCheckoutOpen = useShowroomStore((s) => s.isCheckoutOpen);
  const cart = useShowroomStore((s) => s.cart);
  const coupons = useShowroomStore((s) => s.coupons);
  const appliedCoupon = useShowroomStore((s) => s.appliedCoupon);
  const userEmail = useShowroomStore((s) => s.userEmail);
  const userProfile = useShowroomStore((s) => s.userProfile);
  const setCheckoutOpen = useShowroomStore((s) => s.setCheckoutOpen);
  const setCartOpen = useShowroomStore((s) => s.setCartOpen);
  const openAuthModal = useShowroomStore((s) => s.openAuthModal);
  const applyCoupon = useShowroomStore((s) => s.applyCoupon);
  const acceptServerOrder = useShowroomStore((s) => s.acceptServerOrder);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [razorpayAvailable, setRazorpayAvailable] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile?.name) setName((current) => current || userProfile.name);
    if (userEmail) setEmail((current) => current || userEmail);
  }, [userEmail, userProfile]);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    fetch('/api/payments/status')
      .then((res) => readJsonSafely<{ configured?: boolean }>(res, 'Payment status unavailable'))
      .then((data) => setRazorpayAvailable(Boolean(data.configured)))
      .catch(() => setRazorpayAvailable(false));
  }, [isCheckoutOpen]);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isPaying) setCheckoutOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCheckoutOpen, isPaying, setCheckoutOpen]);

  const subtotalValue = useMemo(
    () =>
      cart.reduce(
        (sum, entry) =>
          sum + (entry.product.pricePlaceholderValue || 0) * entry.quantity,
        0
      ),
    [cart]
  );
  const discountValue = useMemo(() => {
    if (!appliedCoupon || subtotalValue <= 0) return 0;
    const coupon = coupons.find((item) => item.code === appliedCoupon);
    return coupon
      ? Math.round((subtotalValue * coupon.discountPercent) / 100)
      : 0;
  }, [appliedCoupon, coupons, subtotalValue]);
  const totalPayable = Math.max(0, subtotalValue - discountValue);
  const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const finishOrder = (order: OrderRecord) => {
    setCheckoutOpen(false);
    window.dispatchEvent(
      new CustomEvent<OrderRecord>('flora:order-completed', { detail: order })
    );
  };

  const handleCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userProfile) {
      setCheckoutError('Sign in before placing your order.');
      return;
    }
    if (subtotalValue <= 0) {
      setCheckoutError(
        'This catalogue currently has placeholder prices. Please request a quote instead.'
      );
      return;
    }
    const cleanEmail = email.trim() || userEmail || '';
    if (!cleanEmail.includes('@')) {
      setCheckoutError('Enter a valid email address.');
      return;
    }
    if (name.trim().length < 2) {
      setCheckoutError('Enter the customer name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setCheckoutError('Enter a valid 10-digit phone number.');
      return;
    }
    if (address.trim().length < 8) {
      setCheckoutError('Enter the complete delivery address.');
      return;
    }
    if (city.trim().length < 2) {
      setCheckoutError('Enter your city.');
      return;
    }
    if (!/^\d{6}$/.test(pincode.trim())) {
      setCheckoutError('Enter a valid 6-digit pincode.');
      return;
    }

    setCheckoutError(null);
    setIsPaying(true);
    try {
      const currentUser = auth?.currentUser;
      if (!currentUser) {
        throw new Error('Your sign-in has expired. Please sign in again.');
      }
      const idToken = await currentUser.getIdToken();
      const orderPayload = {
        items: cart.map((entry) => ({
          productId: entry.product.id,
          quantity: entry.quantity,
        })),
        couponCode: appliedCoupon || '',
        customerEmail: cleanEmail,
        customerName: name.trim() || userProfile.name,
        customerPhone: phone.trim(),
        deliveryAddress: address.trim(),
        deliveryCity: city.trim(),
        deliveryPincode: pincode.trim(),
        expectedSubtotalValue: subtotalValue,
        expectedDiscountValue: discountValue,
        expectedTotalValue: totalPayable,
      };

      if (paymentMethod === 'cod') {
        const codRes = await fetch('/api/orders/cod', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify(orderPayload),
        });
        const codData = await readJsonSafely<{ order?: OrderRecord; error?: string }>(
          codRes,
          'Could not place your order'
        );
        if (!codRes.ok) {
          throw new Error(codData.error || 'Could not place your order.');
        }
        const order = codData.order as OrderRecord;
        if (
          !order ||
          order.userId !== currentUser.uid ||
          order.paymentProvider !== 'cod' ||
          order.status !== 'Confirmed' ||
          order.subtotalValue !== subtotalValue ||
          order.discountValue !== discountValue ||
          order.totalValue !== totalPayable
        ) {
          throw new Error(
            'Cart prices or order details changed. Please review your cart and try again.'
          );
        }
        acceptServerOrder(order);
        finishOrder(order);
        return;
      }

      const createRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(orderPayload),
      });
      const createData = await readJsonSafely<{
        mode?: string;
        keyId?: string;
        order?: { id: string; amount: number; currency?: string };
        subtotalValue?: number;
        discountValue?: number;
        totalValue?: number;
        error?: string;
      }>(createRes, 'Could not initialize payment');
      if (!createRes.ok) {
        throw new Error(createData.error || 'Could not initialize payment.');
      }
      if (createData.mode !== 'razorpay' || !createData.keyId || !createData.order) {
        throw new Error(
          createData.error || 'Online payment is unavailable. Choose Cash on Delivery.'
        );
      }
      const gatewayOrder = createData.order;
      if (
        createData.subtotalValue !== subtotalValue ||
        createData.discountValue !== discountValue ||
        createData.totalValue !== totalPayable
      ) {
        throw new Error(
          'Cart prices or discount changed. Please close checkout and review your cart before paying.'
        );
      }

      const scriptReady = await loadRazorpayCheckoutScript();
      const Razorpay = (window as RazorpayWindow).Razorpay;
      if (!scriptReady || !Razorpay) {
        throw new Error('Could not load the secure payment window.');
      }

      await new Promise<void>((resolve, reject) => {
        const instance = new Razorpay({
          key: createData.keyId,
          amount: gatewayOrder.amount,
          currency: gatewayOrder.currency || 'INR',
          name: showroomConfig.brand.name,
          description: `${totalItems} showroom item(s)`,
          order_id: gatewayOrder.id,
          prefill: { name: name.trim(), email: cleanEmail },
          theme: { color: '#133329' },
          handler: async (response: Record<string, string>) => {
            try {
              const verifyRes = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({ mode: 'razorpay', ...response }),
              });
              const verifyData = await readJsonSafely<{
                verified?: boolean;
                paymentId?: string;
                order?: OrderRecord;
                error?: string;
              }>(verifyRes, 'Payment verification failed');
              if (!verifyRes.ok || !verifyData.verified) {
                throw new Error(verifyData.error || 'Payment verification failed.');
              }
              const order = verifyData.order as OrderRecord;
              if (
                !order ||
                order.userId !== currentUser.uid ||
                order.gatewayOrderId !== gatewayOrder.id ||
                order.paymentId !== verifyData.paymentId ||
                order.status !== 'Payment Verified'
              ) {
                throw new Error('Verified order response was invalid.');
              }
              acceptServerOrder(order);
              finishOrder(order);
              resolve();
            } catch (error) {
              reject(error);
            }
          },
          modal: {
            ondismiss: () => reject(new Error('Payment cancelled.')),
          },
        });
        instance.on('payment.failed', (response) => {
          reject(
            new Error(
              response.error?.description ||
                'Payment failed. Please try again or choose Cash on Delivery.'
            )
          );
        });
        instance.open();
      });
    } catch (error) {
      setCheckoutError(
        error instanceof Error ? error.message : 'Could not complete checkout.'
      );
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          className="fixed inset-0 z-[110] h-dvh overflow-y-auto overscroll-contain touch-pan-y bg-[#f6f1e9] text-[#18221e]"
        >
          <header className="sticky top-0 z-10 border-b border-[#133329]/10 bg-[#f6f1e9]/95 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
              <button
                type="button"
                onClick={() => {
                  setCheckoutOpen(false);
                  setCartOpen(true);
                }}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#133329] transition hover:text-[#b9975b]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to bag</span>
                <ShoppingBag className="h-4 w-4 sm:hidden" />
              </button>
              <div className="flex items-center gap-2.5">
                <img
                  src="/flora-logo.jpg"
                  alt="Flora Interiors Hub"
                  className="h-9 w-10 rounded-lg border border-[#b9975b]/40 bg-[#FEF8EC] p-0.5 object-contain shadow-xs"
                />
                <div className="text-left">
                  <div className="font-serif text-sm font-semibold tracking-[0.1em] text-[#133329] sm:text-base">
                    FLORA <span className="text-[#b9975b]">INTERIORS HUB</span>
                  </div>
                  <div className="text-[8px] uppercase tracking-[0.26em] text-[#133329]/55">
                    Secure Checkout
                  </div>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#133329]/65">
                <LockKeyhole className="h-3.5 w-3.5 text-[#b9975b]" />
                Secure
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-12">
            <div className="mb-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#b9975b]">
                Almost yours
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium text-[#133329] sm:text-4xl">
                Checkout
              </h1>
              <p className="mt-2 text-sm text-[#18221e]/60">
                Confirm your delivery details and choose how you would like to pay.
              </p>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-12">
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-7">
                {!userProfile && (
                  <section className="flex flex-col gap-3 rounded-2xl border border-[#b9975b]/30 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-serif text-lg font-medium text-[#133329]">
                        Sign in to continue
                      </h2>
                      <p className="mt-1 text-xs text-[#18221e]/60">
                        Your account keeps your orders and delivery details together.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutOpen(false);
                        openAuthModal('login');
                      }}
                      className="shrink-0 rounded-full bg-[#133329] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white"
                    >
                      Sign in
                    </button>
                  </section>
                )}

                <section className="rounded-2xl border border-[#133329]/10 bg-white p-5 sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#133329] text-xs font-semibold text-[#d4b475]">
                      1
                    </span>
                    <div>
                      <h2 className="font-serif text-xl font-medium text-[#133329]">
                        Delivery details
                      </h2>
                      <p className="text-xs text-[#18221e]/55">
                        Where should we send your selection?
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className={`${fieldClass} sm:col-span-2`}
                    />
                    <input
                      required
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className={fieldClass}
                    />
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone number"
                      className={fieldClass}
                    />
                    <textarea
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Full delivery address"
                      rows={3}
                      className={`${fieldClass} resize-y sm:col-span-2`}
                    />
                    <input
                      required
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className={fieldClass}
                    />
                    <input
                      required
                      autoComplete="postal-code"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) =>
                        setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="6-digit pincode"
                      className={fieldClass}
                    />
                  </div>
                </section>

                <section className="rounded-2xl border border-[#133329]/10 bg-white p-5 sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#133329] text-xs font-semibold text-[#d4b475]">
                      2
                    </span>
                    <div>
                      <h2 className="font-serif text-xl font-medium text-[#133329]">
                        Payment method
                      </h2>
                      <p className="text-xs text-[#18221e]/55">
                        Choose your preferred payment option.
                      </p>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {([
                      {
                        id: 'cod',
                        title: 'Cash on Delivery',
                        description: 'Pay when your order arrives',
                      },
                      {
                        id: 'razorpay',
                        title: 'Pay Online',
                        description: razorpayAvailable
                          ? 'UPI, cards & netbanking'
                          : 'Online payment setup pending',
                      },
                    ] as const).map((method) => {
                      const selected = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setPaymentMethod(method.id);
                            setCheckoutError(null);
                          }}
                          className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                            selected
                              ? 'border-[#133329] bg-[#133329]/[0.04] ring-1 ring-[#133329]'
                              : 'border-[#133329]/12 hover:border-[#b9975b]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? 'border-[#133329] bg-[#133329] text-white'
                                : 'border-[#133329]/25'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-[#133329]">
                              {method.title}
                            </span>
                            <span className="mt-1 block text-xs text-[#18221e]/55">
                              {method.description}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-[10px] text-[#18221e]/50">
                    <ShieldCheck className="h-4 w-4 text-[#b9975b]" />
                    Your order and payment details are handled securely.
                  </div>
                </section>

                {checkoutError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {checkoutError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isPaying || !userProfile || cart.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#133329] px-6 py-4 text-sm font-semibold uppercase tracking-[0.13em] text-[#f6f1e9] shadow-lg transition hover:bg-[#1e4a3b] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPaying ? (
                    'Processing order...'
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 text-[#d4b475]" />
                      {paymentMethod === 'cod' ? 'Place order' : 'Pay securely'}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                <p className="text-center text-[10px] text-[#18221e]/45">
                  By placing your order, you agree to our order and delivery terms.
                </p>
              </form>

              <aside className="lg:sticky lg:top-24">
                <div className="rounded-2xl border border-[#133329]/10 bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center justify-between border-b border-[#133329]/10 pb-4">
                    <h2 className="font-serif text-xl font-medium text-[#133329]">
                      Your order
                    </h2>
                    <span className="rounded-full bg-[#f6f1e9] px-3 py-1 text-[10px] font-semibold text-[#133329]">
                      {totalItems} {totalItems === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <div className="max-h-[34vh] space-y-4 overflow-y-auto py-4">
                    {cart.map(({ product, quantity }) => (
                      <div key={product.id} className="flex gap-3">
                        <ProductThumbnail
                          productId={product.id}
                          zoneId={product.zoneId}
                          inspectPreset={product.inspectPreset}
                          imageUrl={product.imageUrl}
                          alt={product.name}
                          categoryLabel={product.category}
                          className="h-16 w-16 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="line-clamp-2 text-sm font-medium text-[#133329]">
                            {product.name}
                          </div>
                          <div className="mt-1 text-[11px] text-[#18221e]/50">
                            Qty {quantity} · {product.sku}
                          </div>
                        </div>
                        <div className="shrink-0 text-right text-xs font-semibold text-[#133329]">
                          {product.pricePlaceholderValue > 0
                            ? `₹${(
                                product.pricePlaceholderValue * quantity
                              ).toLocaleString('en-IN')}`
                            : 'Quote'}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 border-y border-[#133329]/10 py-4">
                    <input
                      aria-label="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const valid = applyCoupon(couponInput);
                          setCouponMessage(
                            valid ? `Applied ${couponInput.toUpperCase()}` : 'Invalid coupon code'
                          );
                        }
                      }}
                      placeholder="Coupon code"
                      className="min-w-0 flex-1 rounded-full border border-[#133329]/15 px-4 py-2 text-xs outline-none focus:border-[#b9975b]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const valid = applyCoupon(couponInput);
                        setCouponMessage(
                          valid ? `Applied ${couponInput.toUpperCase()}` : 'Invalid coupon code'
                        );
                      }}
                      className="rounded-full border border-[#133329] px-4 py-2 text-xs font-semibold text-[#133329] transition hover:bg-[#133329] hover:text-white"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMessage && (
                    <p className="mt-2 text-xs text-[#b9975b]">{couponMessage}</p>
                  )}

                  <div className="space-y-3 pt-4 text-sm">
                    <div className="flex justify-between text-[#18221e]/65">
                      <span>Subtotal</span>
                      <span>
                        {subtotalValue > 0
                          ? `₹${subtotalValue.toLocaleString('en-IN')}`
                          : 'Custom quote'}
                      </span>
                    </div>
                    {discountValue > 0 && (
                      <div className="flex justify-between text-[#b9975b]">
                        <span>Discount{appliedCoupon ? ` · ${appliedCoupon}` : ''}</span>
                        <span>-₹{discountValue.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-[#133329]/10 pt-3 font-semibold text-[#133329]">
                      <span>Total</span>
                      <span>
                        {totalPayable > 0
                          ? `₹${totalPayable.toLocaleString('en-IN')}`
                          : 'Custom quote'}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    setCartOpen(true);
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 py-2 text-xs font-medium text-[#133329]/65 transition hover:text-[#133329]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Return to bag
                </button>
              </aside>
            </div>
          </div>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
