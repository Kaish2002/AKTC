export type EntryFee = { label: string; amount: number };
/** INR. Amounts supplied by the organiser; no entry-unit or payment rules inferred. */
export const entryFees: Record<string, readonly EntryFee[]> = {
  cricket: [{label:'UG courses',amount:500},{label:'PG',amount:2000},{label:'Teachers',amount:3000}],
  ludo: [{label:'Entry',amount:30},{label:'Re-entry',amount:50}],
  carrom: [{label:'Singles',amount:50},{label:'Doubles',amount:100}],
  'table-tennis': [{label:'Entry',amount:50}],
  chess: [{label:'Entry',amount:50}],
  football: [{label:'UG',amount:250},{label:'PG',amount:500},{label:'Teachers',amount:500}],
  'tug-of-war': [{label:'UG',amount:200},{label:'PG',amount:500},{label:'Teachers',amount:500}],
  volleyball: [{label:'UG',amount:200},{label:'PG',amount:300},{label:'Teachers',amount:500}],
  badminton: [{label:'Singles',amount:50},{label:'Doubles',amount:150},{label:'Re-entry',amount:50}],
};
export const rupees=(amount:number)=>'₹'+amount.toLocaleString('en-IN');
