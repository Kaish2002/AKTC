export type EntryFee = { label: string; amount: number };
/** INR. Official registration fee sheet supplied by the organising batch. */
export const entryFees: Record<string, readonly EntryFee[]> = {
  cricket: [{label:'UG',amount:500},{label:'Interns',amount:1000},{label:'PG',amount:2000},{label:'Teachers',amount:3000}],
  ludo: [{label:'Individual',amount:30},{label:'Re-entry',amount:25}],
  carrom: [{label:'Singles',amount:50},{label:'Doubles',amount:100}],
  'table-tennis': [{label:'Individual',amount:30}],
  chess: [{label:'Individual',amount:50}],
  football: [{label:'UG',amount:300},{label:'Interns',amount:400},{label:'PG',amount:800},{label:'Teachers',amount:800}],
  'tug-of-war': [{label:'UG',amount:100},{label:'Interns',amount:100},{label:'PG',amount:300},{label:'Teachers',amount:300}],
  volleyball: [{label:'UG',amount:100},{label:'Interns',amount:150},{label:'PG',amount:300},{label:'Teachers',amount:300}],
  badminton: [{label:'Singles (UG)',amount:50},{label:'Doubles',amount:100},{label:'Re-entry',amount:50}],
};
export const officialFeeSheet='/documents/olympia-2026-official-fees.jpeg';
export const rupees=(amount:number)=>'₹'+amount.toLocaleString('en-IN');
