import React, { useState, useMemo } from 'react';
import {
  Ship, MapPin, Globe, Calendar, Package, DollarSign, ArrowRight, ArrowLeft,
  CheckCircle2, User, Mail, Sprout, Users, Wallet, Info, TrendingDown
} from 'lucide-react';

// ==========================================
// CONFIGURABLE DATA
// ==========================================
const ORIGIN_COUNTRIES = [
  "Brazil", "Colombia", "Ethiopia", "Guatemala",
  "Honduras", "India", "Peru", "Vietnam"
];

const DESTINATION_COUNTRIES = [
  "United States", "Canada", "United Kingdom", "Germany",
  "Japan", "Australia", "Netherlands"
];

// Rough per-bag logistics cost ranges (USD) — directional only.
// Replace with real lane data from your ops team before going live.
const REGION_RANGES = {
  "Brazil":     { low: 28, high: 42 },
  "Colombia":   { low: 30, high: 45 },
  "Ethiopia":   { low: 38, high: 58 },
  "Guatemala":  { low: 30, high: 46 },
  "Honduras":   { low: 30, high: 46 },
  "India":      { low: 36, high: 54 },
  "Peru":       { low: 32, high: 48 },
  "Vietnam":    { low: 34, high: 52 },
};

const DEST_MULTIPLIER = {
  "United States":  1.00,
  "Canada":         1.05,
  "United Kingdom": 1.10,
  "Germany":        1.10,
  "Netherlands":    1.08,
  "Japan":          1.20,
  "Australia":      1.25,
};

const TOTAL_STEPS = 3;

export default function App() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    origin: '', destination: '', bags: '', fobPrice: '',
    hasDeadline: 'no', deadlineDate: '',
    firstName: '', lastName: '', farmName: '', email: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Lightweight enrichment: guess farm name from email domain on blur
  const handleEmailBlur = () => {
    if (!formData.email || formData.farmName) return;
    const match = formData.email.match(/@([^.]+)\./);
    if (match && match[1]) {
      const generic = ['gmail', 'yahoo', 'hotmail', 'outlook', 'icloud', 'proton'];
      if (!generic.includes(match[1].toLowerCase())) {
        const guess = match[1]
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase());
        setFormData(prev => ({ ...prev, farmName: guess }));
      }
    }
  };

  // Live estimate — directional only
  const estimate = useMemo(() => {
    const bags = parseInt(formData.bags, 10);
    const range = REGION_RANGES[formData.origin];
    const mult = DEST_MULTIPLIER[formData.destination] || 1.0;
    if (!bags || !range) return null;
    return {
      low: Math.round(bags * range.low * mult),
      high: Math.round(bags * range.high * mult),
      perBagLow: Math.round(range.low * mult),
      perBagHigh: Math.round(range.high * mult),
    };
  }, [formData.bags, formData.origin, formData.destination]);

  const canAdvanceStep1 =
    formData.origin && formData.destination &&
    formData.bags && parseInt(formData.bags, 10) >= 5;

  const canAdvanceStep2 = formData.fobPrice &&
    (formData.hasDeadline === 'no' ||
      (formData.hasDeadline === 'yes' && formData.deadlineDate));

  const canSubmit =
    formData.firstName && formData.lastName &&
    formData.farmName && formData.email;

  const handleNext = () => setStep(s => Math.min(s + 1, TOTAL_STEPS));
  const handleBack = () => setStep(s => Math.max(s - 1, 1));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
  };

  const resetForm = () => {
    setIsSuccess(false);
    setStep(1);
    setFormData({
      origin: '', destination: '', bags: '', fobPrice: '',
      hasDeadline: 'no', deadlineDate: '',
      firstName: '', lastName: '', farmName: '', email: ''
    });
  };

  // ==========================================
  // SUCCESS SCREEN
  // ==========================================
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4 font-sans">
        <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8 border-t-8 border-orange-500">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-700" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 text-center mb-2">
            Your indicative estimate is ready
          </h2>
          <p className="text-stone-600 text-center mb-6">
            Based on typical routes, here's a directional range for {formData.bags} bags from {formData.origin} to {formData.destination}.
          </p>

          {estimate && (
            <div className="bg-gradient-to-br from-[#2A523A] to-[#1f3d2c] text-white rounded-xl p-6 mb-6">
              <div className="text-xs uppercase tracking-wider text-orange-300 font-semibold mb-2">
                Indicative logistics cost
              </div>
              <div className="text-4xl font-bold mb-1">
                ${estimate.low.toLocaleString()}–${estimate.high.toLocaleString()}
              </div>
              <div className="text-sm text-green-100">
                ≈ ${estimate.perBagLow}–${estimate.perBagHigh} per bag, all-in
              </div>
              <div className="mt-4 pt-4 border-t border-white/20 text-xs text-green-100 leading-relaxed">
                <Info className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                This is a directional estimate. Our team is preparing your precise quote with current freight rates and will email {formData.email} within 24 hours.
              </div>
            </div>
          )}

          <div className="bg-stone-50 rounded-xl p-4 mb-6 text-sm text-stone-700">
            <div className="font-semibold text-stone-900 mb-2">What happens next</div>
            <ol className="space-y-1.5 list-decimal list-inside text-stone-600">
              <li>Our logistics team reviews your route within 24 hours</li>
              <li>You receive a precise quote with all costs broken out</li>
              <li>If you accept, we coordinate pickup directly with you</li>
            </ol>
          </div>

          <button
            onClick={resetForm}
            className="w-full bg-orange-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN FORM
  // ==========================================
  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-5xl mx-auto">

        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-stone-900 tracking-tight mb-4">
            <span className="text-orange-600">Algrano</span> for Producers
          </h1>
          <p className="text-xl text-stone-600 max-w-2xl mx-auto font-medium">
            Your prices. Your terms. Our infrastructure.
          </p>
          <p className="text-md text-stone-500 max-w-2xl mx-auto mt-2">
            Used by 1,200+ producers across 23 countries. Get an indicative shipping estimate in under a minute.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col lg:flex-row border border-stone-200">

          {/* LEFT PANEL — value props */}
          <div className="bg-[#2A523A] text-white p-8 lg:w-1/3 flex flex-col justify-between relative order-2 lg:order-1">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-orange-500"></div>

            <div>
              <h3 className="text-2xl font-bold text-white mb-8">Infrastructure built to help you grow</h3>
              <ul className="space-y-8">
                <li className="flex items-start">
                  <Users className="w-7 h-7 text-orange-400 mr-4 flex-shrink-0" />
                  <div>
                    <strong className="block text-white text-lg">Your customers stay yours</strong>
                    <span className="text-green-100 text-sm leading-relaxed block mt-1">
                      No fees to you if you bring your own customers. See what roasters pay with full transparency.
                    </span>
                  </div>
                </li>
                <li className="flex items-start">
                  <Ship className="w-7 h-7 text-orange-400 mr-4 flex-shrink-0" />
                  <div>
                    <strong className="block text-white text-lg">End-to-End Logistics</strong>
                    <span className="text-green-100 text-sm leading-relaxed block mt-1">
                      Ship small volumes (5+ bags) via consolidated containers with our global team of experts.
                    </span>
                  </div>
                </li>
                <li className="flex items-start">
                  <Wallet className="w-7 h-7 text-orange-400 mr-4 flex-shrink-0" />
                  <div>
                    <strong className="block text-white text-lg">Grower Capital</strong>
                    <span className="text-green-100 text-sm leading-relaxed block mt-1">
                      Turn contracts into cash flow. Secure pre-payments available from your second year.
                    </span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="mt-12 bg-white/10 p-5 rounded-xl border border-white/20 backdrop-blur-sm">
              <p className="text-sm text-green-50 italic leading-relaxed">
                "Algrano's shipping services ensured the smooth transport of our coffees. Algrano's team gives us constant updates and replies quickly to our queries at all times."
              </p>
              <div className="mt-4">
                <p className="text-sm text-orange-300 font-bold uppercase tracking-wider">— Pavan Nanjappa</p>
                <p className="text-xs text-green-200">Venkids Valley Estate, India</p>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL — form */}
          <div className="p-8 lg:p-10 lg:w-2/3 bg-white order-1 lg:order-2">

            {/* Progress indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                  Step {step} of {TOTAL_STEPS}
                </span>
                <span className="text-xs text-stone-500">
                  {step === 1 && 'Route & volume'}
                  {step === 2 && 'Pricing & timing'}
                  {step === 3 && 'Your details'}
                </span>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      i <= step ? 'bg-orange-500' : 'bg-stone-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* ===== STEP 1: ROUTE & VOLUME ===== */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xl font-bold text-stone-900 mb-1 flex items-center">
                      <Globe className="w-5 h-5 mr-2 text-orange-500" />
                      Where are you shipping?
                    </h4>
                    <p className="text-sm text-stone-500 mb-5">Tell us the route and volume — we'll show you a directional estimate.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Origin</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MapPin className="h-5 w-5 text-stone-400" />
                        </div>
                        <select
                          required name="origin" value={formData.origin} onChange={handleInputChange}
                          className="w-full pl-10 rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border bg-white transition-colors"
                        >
                          <option value="" disabled>Select origin</option>
                          {ORIGIN_COUNTRIES.map(country => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Destination</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MapPin className="h-5 w-5 text-stone-400" />
                        </div>
                        <select
                          required name="destination" value={formData.destination} onChange={handleInputChange}
                          className="w-full pl-10 rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border bg-white transition-colors"
                        >
                          <option value="" disabled>Select destination</option>
                          {DESTINATION_COUNTRIES.map(country => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 mb-1">Number of bags</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Package className="h-5 w-5 text-stone-400" />
                        </div>
                        <input
                          type="number" min="5" required name="bags" value={formData.bags} onChange={handleInputChange}
                          className="w-full pl-10 rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border transition-colors"
                          placeholder="Min. 5 bags (60–70kg each)"
                        />
                      </div>
                      <p className="mt-1 text-xs text-stone-500 flex items-center">
                        <Info className="w-3 h-3 mr-1" />
                        We accept partial loads from 5 bags via consolidated containers.
                      </p>
                    </div>
                  </div>

                  {estimate && (
                    <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                      <div className="flex items-start">
                        <TrendingDown className="w-5 h-5 text-orange-600 mr-3 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="text-xs uppercase tracking-wider text-orange-700 font-semibold mb-1">
                            Typical range for this route
                          </div>
                          <div className="text-lg font-bold text-stone-900">
                            ${estimate.low.toLocaleString()}–${estimate.high.toLocaleString()}
                            <span className="text-sm font-normal text-stone-600 ml-2">
                              (${estimate.perBagLow}–${estimate.perBagHigh}/bag)
                            </span>
                          </div>
                          <div className="text-xs text-stone-600 mt-1">
                            Continue to get a precise quote tailored to your shipment.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ===== STEP 2: PRICING & TIMING ===== */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xl font-bold text-stone-900 mb-1 flex items-center">
                      <DollarSign className="w-5 h-5 mr-2 text-orange-500" />
                      Pricing & timing
                    </h4>
                    <p className="text-sm text-stone-500 mb-5">A few details so we can prepare an accurate quote.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Your FOB price (USD/kg)</label>
                    <div className="relative max-w-xs">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <DollarSign className="h-5 w-5 text-stone-400" />
                      </div>
                      <input
                        type="number" min="0" step="0.01" required name="fobPrice" value={formData.fobPrice} onChange={handleInputChange}
                        className="w-full pl-10 rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border transition-colors"
                        placeholder="e.g. 6.50"
                      />
                    </div>
                    <p className="mt-1 text-xs text-stone-500">You set your own prices — we never mark them up.</p>
                  </div>

                  <div className="bg-stone-50 p-4 rounded-xl border border-stone-100">
                    <label className="block text-sm font-medium text-stone-800 mb-3">Does your buyer have a strict arrival deadline?</label>
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-8">
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio" name="hasDeadline" value="no"
                          checked={formData.hasDeadline === 'no'} onChange={handleInputChange}
                          className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-stone-300"
                        />
                        <span className="ml-2 text-sm text-stone-700 group-hover:text-stone-900 transition-colors">No, delivery is flexible</span>
                      </label>
                      <label className="flex items-center cursor-pointer group">
                        <input
                          type="radio" name="hasDeadline" value="yes"
                          checked={formData.hasDeadline === 'yes'} onChange={handleInputChange}
                          className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-stone-300"
                        />
                        <span className="ml-2 text-sm text-stone-700 group-hover:text-stone-900 transition-colors">Yes, deadline required</span>
                      </label>
                    </div>

                    {formData.hasDeadline === 'yes' && (
                      <div className="mt-4 pt-4 border-t border-stone-200">
                        <label className="block text-sm font-medium text-stone-700 mb-1">Required arrival date</label>
                        <div className="relative max-w-xs">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Calendar className="h-5 w-5 text-stone-400" />
                          </div>
                          <input
                            type="date" required={formData.hasDeadline === 'yes'} name="deadlineDate" value={formData.deadlineDate} onChange={handleInputChange}
                            className="w-full pl-10 rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border transition-colors"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ===== STEP 3: CONTACT ===== */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xl font-bold text-stone-900 mb-1 flex items-center">
                      <User className="w-5 h-5 mr-2 text-orange-500" />
                      Where should we send your quote?
                    </h4>
                    <p className="text-sm text-stone-500 mb-5">Last step — we'll email your precise estimate within 24 hours.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">First name</label>
                      <input
                        type="text" required name="firstName" value={formData.firstName} onChange={handleInputChange}
                        className="w-full rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border transition-colors"
                        placeholder="Fernando"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1">Last name</label>
                      <input
                        type="text" required name="lastName" value={formData.lastName} onChange={handleInputChange}
                        className="w-full rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border transition-colors"
                        placeholder="Garcia"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 mb-1">Email address</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-5 w-5 text-stone-400" />
                        </div>
                        <input
                          type="email" required name="email" value={formData.email}
                          onChange={handleInputChange} onBlur={handleEmailBlur}
                          className="w-full pl-10 rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border transition-colors"
                          placeholder="juan@fincaalto.coffee"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 mb-1">Farm / cooperative name</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Sprout className="h-5 w-5 text-stone-400" />
                        </div>
                        <input
                          type="text" required name="farmName" value={formData.farmName} onChange={handleInputChange}
                          className="w-full pl-10 rounded-lg border-stone-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2.5 border transition-colors"
                          placeholder="Finca Alto Coffee"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-stone-50 rounded-xl p-4 border border-stone-200">
                    <div className="text-xs uppercase tracking-wider text-stone-500 font-semibold mb-2">Your request</div>
                    <div className="text-sm text-stone-700 space-y-1">
                      <div><span className="text-stone-500">Route:</span> {formData.origin} → {formData.destination}</div>
                      <div><span className="text-stone-500">Volume:</span> {formData.bags} bags</div>
                      <div><span className="text-stone-500">FOB price:</span> ${formData.fobPrice}/kg</div>
                      {formData.hasDeadline === 'yes' && (
                        <div><span className="text-stone-500">Arrival deadline:</span> {formData.deadlineDate}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ===== NAVIGATION ===== */}
              <div className="flex items-center gap-3 pt-4">
                {step > 1 && (
                  <button
                    type="button" onClick={handleBack}
                    className="flex items-center justify-center py-3 px-5 border border-stone-300 rounded-xl text-stone-700 font-medium hover:bg-stone-50 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                  </button>
                )}

                {step < TOTAL_STEPS && (
                  <button
                    type="button" onClick={handleNext}
                    disabled={(step === 1 && !canAdvanceStep1) || (step === 2 && !canAdvanceStep2)}
                    className={`flex-1 flex items-center justify-center py-3 px-5 rounded-xl shadow-md text-base font-bold text-white transition-all ${
                      ((step === 1 && !canAdvanceStep1) || (step === 2 && !canAdvanceStep2))
                        ? 'bg-stone-300 cursor-not-allowed'
                        : 'bg-orange-600 hover:bg-orange-700 hover:shadow-lg hover:-translate-y-0.5'
                    }`}
                  >
                    {step === 1 ? 'See my estimate range' : 'Continue'}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </button>
                )}

                {step === TOTAL_STEPS && (
                  <button
                    type="submit" disabled={isSubmitting || !canSubmit}
                    className={`flex-1 flex items-center justify-center py-3 px-5 rounded-xl shadow-md text-base font-bold text-white transition-all ${
                      isSubmitting || !canSubmit
                        ? 'bg-stone-300 cursor-not-allowed'
                        : 'bg-orange-600 hover:bg-orange-700 hover:shadow-lg hover:-translate-y-0.5'
                    }`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Preparing your quote...
                      </span>
                    ) : (
                      <>Get my precise quote <ArrowRight className="ml-2 w-5 h-5" /></>
                    )}
                  </button>
                )}
              </div>

              <p className="text-center text-xs text-stone-500 pt-2">
                Estimate within 24 hours. By submitting, you agree to Algrano's transparent pricing model. No hidden fees.
              </p>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}