// Sample data for the Silver ERP demo. Weights are in hundredths of a gram, so the sums are exact.
export const PIECES = [4825, 3640, 5210, 4175];
export const LEDGER_LINES = 8;

export type Entry = { piece: number; cancel: boolean };

/** Like the real system, the ledger is only added to, and stock follows from it. */
export const inStock = (entries: Entry[]) =>
  PIECES.map((_, i) => i).filter((i) => {
    const last = entries.filter((e) => e.piece === i).at(-1);
    return !last || last.cancel;
  });

export const grams = (hundredths: number) => `${(hundredths / 100).toFixed(2)} g`;
