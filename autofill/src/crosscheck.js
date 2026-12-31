// Cross-checks that need more than one return: last year against this year, and one spouse against the other.
// They only report differences. They never change a figure.
const num = x => Number(x) || 0;
const sum = (arr, k, pick = () => true) => (arr || []).filter(pick).reduce((s, x) => s + num(x[k]), 0);
const fmt = n => Math.round(n).toLocaleString('en-IN');
const isSpouse = x => x.spouse === true;

// wealth.lastYear = { netWealth, assets, liabilities } copied from the return actually filed last year.
export function carryForward(d) {
  const w = d.wealth || {}, ly = w.lastYear;
  if (!ly) return ['No wealth.lastYear in the data file: the opening net wealth was not checked against last year\'s filed return.'];
  const out = [];
  if (num(w.openingNetWealth) !== num(ly.netWealth)) {
    out.push(`Opening net wealth Tk ${fmt(num(w.openingNetWealth))} is not last year's filed net wealth Tk ${fmt(num(ly.netWealth))}. This year must start from the figure that was filed.`);
  }
  const listed = num(ly.assets) - num(ly.liabilities);
  if (ly.assets !== undefined && listed !== num(ly.netWealth)) {
    out.push(`Last year's filed net wealth Tk ${fmt(num(ly.netWealth))} differs from last year's listed assets less liabilities Tk ${fmt(listed)} by Tk ${fmt(num(ly.netWealth) - listed)}. That gap carries into this year: find its cause in last year's return.`);
  }
  return out;
}

// Entries between spouses are marked "spouse": true in both data files.
export function spouseCheck(mine, theirs) {
  const out = [];
  const pair = (label, given, received) => {
    if (given !== received) out.push(`${label}: one return shows Tk ${fmt(given)} going out, the other shows Tk ${fmt(received)} coming in. Both returns must show the same amount.`);
  };
  const side = (a, b, who) => {
    pair(`Gift ${who}`, sum(a.wealth?.otherOutflows, 'amount', isSpouse), sum(b.wealth?.otherReceipts, 'amount', isSpouse));
    pair(`Loan ${who}`, sum(a.assets?.loansGiven, 'amount', isSpouse), sum(b.liabilities, 'amountOwed', isSpouse));
  };
  side(mine, theirs, 'from first to second');
  side(theirs, mine, 'from second to first');
  const gold = d => (d.assets?.gold || []).map(g => `${num(g.quantity)} ${g.unit || ''}`.trim()).join(' + ') || 'none';
  if (mine.assets?.gold?.length && theirs.assets?.gold?.length) {
    out.push(`Gold is listed in both returns (first: ${gold(mine)}; second: ${gold(theirs)}). Each piece belongs in its owner's return only: confirm none is counted twice.`);
  }
  return out;
}
