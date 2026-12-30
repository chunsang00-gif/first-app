'use strict';
const assert = require('node:assert/strict');
const { previewMoneyDecision } = require('./qa-money-decision-context-v1');

const sample = {
  method: 'fixed-simple-interest-static-debt-locked-savings',
  comparisonAmountWon: 10000000,
  accessibleCashWon: 16000000,
  minimumReserveWon: 6000000,
  termMonths: 12,
  debtBalanceWon: 15000000,
  debtAnnualBps: 650,
  savingAnnualBps: 400,
  savingTaxBps: 1540,
  earlyRepayFeeWon: 100000
};
const a = previewMoneyDecision(sample);
assert.equal(a.status, 'estimate');
assert.equal(a.inputs.termMonths, 12);
assert.equal(a.savings.grossInterestWon, 400000);
assert.equal(a.savings.interestTaxWon, 61600);
assert.equal(a.savings.netInterestWon, 338400);
assert.equal(a.repayment.interestAvoidedWon, 650000);
assert.equal(a.repayment.netBenefitWon, 550000);
assert.equal(a.comparison.repaymentMinusSavingsWon, 211600);
assert.equal(a.comparison.higherEstimatedBenefit, 'repayment');
assert.equal(a.savings.accessibleReserveWon, 6000000);
assert.equal(a.repayment.accessibleReserveWon, 5900000);
assert.equal(a.savings.reserveFloorMet, true);
assert.equal(a.repayment.reserveFloorMet, false);
assert.equal(a.repayment.reserveShortfallWon, 100000);
assert.equal(a.source, 'self-reported-factual-inputs-only');
assert.equal(a.astrologyInterpretation, false);
assert.equal(a.editorialApproved, false);
assert.equal(a.saleApproved, false);
assert.ok(a.limitations.length >= 3);
assert.ok(a.readable.summary.includes('211,600원'));
assert.ok(a.readable.reserve.includes('100,000원'));

const b = previewMoneyDecision({ ...sample, debtAnnualBps: 200 });
assert.equal(b.status, 'estimate');
assert.equal(b.repayment.netBenefitWon, 100000);
assert.equal(b.comparison.higherEstimatedBenefit, 'savings');
assert.equal(b.comparison.repaymentMinusSavingsWon, -238400);
assert.match(b.readable.summary, /238,400원/);
const c = previewMoneyDecision({ ...sample, comparisonAmountWon: 10000, debtAnnualBps: 0, savingAnnualBps: 0, earlyRepayFeeWon: 0 });
assert.equal(c.comparison.higherEstimatedBenefit, 'tie');
const d = previewMoneyDecision({ ...sample, comparisonAmountWon: 7, termMonths: 1, debtAnnualBps: 9999, savingAnnualBps: 9999, savingTaxBps: 10000, earlyRepayFeeWon: 0 });
assert.equal(d.savings.netInterestWon, 0);
assert.equal(d.repayment.interestAvoidedWon, 1); // 0.583275 rounds to a won
assert.equal(d.comparison.higherEstimatedBenefit, 'repayment');
const e = previewMoneyDecision({ ...sample, comparisonAmountWon: 1, termMonths: 1, debtAnnualBps: 1, savingAnnualBps: 2, savingTaxBps: 0, earlyRepayFeeWon: 0 });
assert.equal(e.comparison.higherEstimatedBenefit, 'tie'); // both zero to displayed won
const invalid = [
 null, [], {}, { ...sample, extra: 1 }, { ...sample, chart: 'not input' },
 { ...sample, method: 'variable-rate' }, { ...sample, termMonths: 0 }, { ...sample, termMonths: 61 },
 { ...sample, termMonths: '12' }, { ...sample, debtAnnualBps: NaN }, { ...sample, savingAnnualBps: Infinity },
 { ...sample, debtAnnualBps: -1 }, { ...sample, savingTaxBps: 10001 }, { ...sample, savingAnnualBps: 10001 },
 { ...sample, comparisonAmountWon: 0 }, { ...sample, comparisonAmountWon: Number.MAX_SAFE_INTEGER+1 },
 { ...sample, comparisonAmountWon: 1.5 }, { ...sample, accessibleCashWon: 9999999 },
 { ...sample, debtBalanceWon: 9999999 }, { ...sample, earlyRepayFeeWon: 6000001 },
 { ...sample, earlyRepayFeeWon: -1 }, { ...sample, minimumReserveWon: -1 },
 { ...sample, accessibleCashWon: 1000000000001 }, { ...sample, debtBalanceWon: '15000000' },
 { ...sample, [Symbol('inject')]: 1 }, Object.assign(Object.create(sample), {})
];
for (const key of Object.keys(sample)) { const obj={...sample}; delete obj[key]; invalid.push(obj); }
const accessor={...sample}; Object.defineProperty(accessor,'termMonths',{get(){throw new Error('not allowed')}});invalid.push(accessor);
for (const obj of invalid) {
  const r = previewMoneyDecision(obj);
  assert.equal(r.status, 'unavailable');
  assert.equal(r.saleApproved, false);
  assert.equal(r.comparison, undefined);
}
assert.deepEqual(sample, {
  method:'fixed-simple-interest-static-debt-locked-savings',
  comparisonAmountWon:10000000,accessibleCashWon:16000000,minimumReserveWon:6000000,
  termMonths:12,debtBalanceWon:15000000,debtAnnualBps:650,savingAnnualBps:400,savingTaxBps:1540,earlyRepayFeeWon:100000
});
console.log(JSON.stringify({status:'pass',positiveCases:5,invalidCases:invalid.length,source:'synthetic user-entered facts; chart intentionally absent',providerCalls:0,saleApproved:false}));
