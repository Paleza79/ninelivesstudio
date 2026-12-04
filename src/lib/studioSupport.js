export const lightingOptions = ['I will bring my own lighting', 'Lighting assistant', 'Lighting equipment', 'Lighting assistant and equipment', 'Please advise me'];
export const supportPolicy = 'Without public liability insurance, a studio attendant must be present to guide and assist you: AUD 20/hour + GST, minimum 2 hours (AUD 40 + GST).';
export const lightingPolicy = 'Lighting is not included. Choose an assistant, equipment, or both: AUD 30–50/hour + GST, subject to availability and a confirmed quote.';
export function attendantEstimate(hours) {
  const duration = Number(hours);
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('A positive duration is required.');
  return Math.max(2, duration) * 20;
}
