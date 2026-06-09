// lib/pricing.ts
// Server-side pricing engine. The client price is a display hint only — always
// recompute here on add-to-cart and at checkout.
//
// Resolution rule (precise spec; CLAUDE.md is the summary):
//   unit = baseUnit + attributeModifiers + fulfilmentModifier
//   where baseUnit = matching bulk tier's unit_price, else variant.base_price,
//   else product.base_price. Bulk tier overrides ONLY the base component.
// All money is integer pence.

export type Money = number; // pence

export interface Variant {
  id: string;
  base_price: Money;
  min_dpi: number | null;
}

export interface AttributeValue {
  id: string;
  attribute_id: string;
  price_modifier: Money;
}

export interface FulfilmentOption {
  id: string;
  price_modifier: Money;
}

export interface PriceTier {
  variant_id: string;
  fulfilment_id: string | null;
  min_qty: number;
  unit_price: Money;
}

export interface PriceInput {
  productBasePrice: Money;
  variant?: Variant | null;
  selectedAttributeValues?: AttributeValue[]; // resolved rows, not codes
  fulfilment?: FulfilmentOption | null;
  tiers?: PriceTier[]; // all tiers for this variant
  quantity: number;
}

export interface PriceResult {
  unitPrice: Money;
  lineTotal: Money;
  appliedTierMinQty: number | null;
  dpiWarning: boolean; // caller sets the actual upload dpi check; see needsDpiWarning
}

/** Pick the best bulk tier: highest min_qty band that is <= quantity, matching
 *  the chosen fulfilment (or a null-fulfilment tier as fallback). */
export function selectTier(
  tiers: PriceTier[] | undefined,
  variantId: string | undefined,
  fulfilmentId: string | null | undefined,
  quantity: number,
): PriceTier | null {
  if (!tiers || !variantId) return null;
  const candidates = tiers
    .filter((t) => t.variant_id === variantId && t.min_qty <= quantity)
    .filter((t) => t.fulfilment_id === fulfilmentId || t.fulfilment_id === null)
    // prefer an exact fulfilment match over a null-fulfilment fallback
    .sort((a, b) => {
      const fa = a.fulfilment_id === fulfilmentId ? 1 : 0;
      const fb = b.fulfilment_id === fulfilmentId ? 1 : 0;
      if (fa !== fb) return fb - fa;
      return b.min_qty - a.min_qty;
    });
  return candidates[0] ?? null;
}

export function resolvePrice(input: PriceInput): PriceResult {
  const {
    productBasePrice,
    variant,
    selectedAttributeValues = [],
    fulfilment,
    tiers,
    quantity,
  } = input;

  if (quantity < 1) throw new Error('quantity must be >= 1');

  const tier = selectTier(tiers, variant?.id, fulfilment?.id ?? null, quantity);

  const baseUnit = tier
    ? tier.unit_price
    : variant?.base_price ?? productBasePrice;

  const attrMods = selectedAttributeValues.reduce(
    (sum, v) => sum + (v.price_modifier ?? 0),
    0,
  );
  const fulfilMod = fulfilment?.price_modifier ?? 0;

  const unitPrice = Math.max(0, baseUnit + attrMods + fulfilMod);
  const lineTotal = unitPrice * quantity;

  return {
    unitPrice,
    lineTotal,
    appliedTierMinQty: tier?.min_qty ?? null,
    dpiWarning: false,
  };
}

/** True if an uploaded image is too low-res for the chosen variant size. */
export function needsDpiWarning(
  uploadWidthPx: number,
  uploadHeightPx: number,
  widthMm: number | null,
  heightMm: number | null,
  minDpi: number | null,
): boolean {
  if (!widthMm || !heightMm || !minDpi) return false;
  const widthIn = widthMm / 25.4;
  const heightIn = heightMm / 25.4;
  const dpiW = uploadWidthPx / widthIn;
  const dpiH = uploadHeightPx / heightIn;
  return Math.min(dpiW, dpiH) < minDpi;
}

// ---------------------------------------------------------------------------
// document_quote auto-pricing. Rates live in products.config, e.g.:
// { "doc": { "perPage": { "A4": 10, "A3": 20 }, "colourMultiplier": 2,
//            "binding": { "wire": 250 }, "stapling": { "left_corner": 0 } } }
// ---------------------------------------------------------------------------
export interface DocFile {
  pages: number;
  print_size: 'A4' | 'A3';
  colour: boolean;
  double_sided: boolean;
  binding: 'none' | 'wire';
  stapling: 'none' | 'left_corner';
}

export interface DocRates {
  perPage: Record<string, Money>;
  colourMultiplier: number;
  binding: Record<string, Money>;
  stapling: Record<string, Money>;
}

export function priceDocumentFile(file: DocFile, rates: DocRates): Money {
  const per = rates.perPage[file.print_size] ?? 0;
  const sheets = file.double_sided ? Math.ceil(file.pages / 2) : file.pages;
  let cost = per * sheets;
  if (file.colour) cost = Math.round(cost * (rates.colourMultiplier ?? 1));
  if (file.binding !== 'none') cost += rates.binding[file.binding] ?? 0;
  if (file.stapling !== 'none') cost += rates.stapling[file.stapling] ?? 0;
  return Math.max(0, cost);
}

export function priceDocumentJob(files: DocFile[], rates: DocRates): Money {
  return files.reduce((sum, f) => sum + priceDocumentFile(f, rates), 0);
}

/** Format pence as a GBP string for display. */
export function formatGBP(pence: Money): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(pence / 100);
}
