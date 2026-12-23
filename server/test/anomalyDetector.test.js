const { test } = require('node:test');
const assert = require('node:assert/strict');
const { detectAnomalies } = require('../utils/anomalyDetector');

// Builds one expense per amount, dated on consecutive days
function expenses(amounts, category = 'Food') {
  return amounts.map((amount, i) => ({
    _id: `${category}-${i + 1}`,
    title: `${category} ${i + 1}`,
    amount,
    category,
    date: new Date(Date.UTC(2025, 0, i + 1)),
  }));
}

const flaggedIds = (report) => report.anomalies.map((a) => a.transactionId);

test('returns an empty report when there are no expenses', () => {
  const report = detectAnomalies([]);
  assert.equal(report.sufficientHistory, false);
  assert.equal(report.totalExpensesCount, 0);
  assert.deepEqual(report.anomalies, []);
  assert.match(report.message, /^Only 0 expense/);
});

test('needs five earlier expenses in the category before flagging', () => {
  const tooFew = detectAnomalies(expenses([100, 100, 100, 100, 1000]));
  assert.equal(tooFew.sufficientHistory, false);
  assert.deepEqual(tooFew.anomalies, []);
  assert.match(tooFew.message, /^Not enough transaction history/);

  const enough = detectAnomalies(expenses([100, 100, 100, 100, 100, 1000]));
  assert.equal(enough.sufficientHistory, true);
  assert.equal(enough.message, '');
  assert.deepEqual(flaggedIds(enough), ['Food-6']);
});

test('reports the figures and explanation for a spike', () => {
  // Average 100, standard deviation 20, so the threshold is 140
  const [spike] = detectAnomalies(expenses([80, 120, 80, 120, 80, 120, 300])).anomalies;
  assert.equal(spike.historicalAverage, 100);
  assert.equal(spike.stdDev, 20);
  assert.equal(spike.threshold, 140);
  assert.equal(spike.percentageAboveAverage, 200);
  assert.equal(spike.multiplier, 3);
  assert.match(spike.explanation, /food expense of ₹300 .* average of ₹100\..* 3 times/);
});

test('ignores increases of less than 50% even when spending is steady', () => {
  const steady = [100, 100, 100, 100, 100];
  assert.deepEqual(detectAnomalies(expenses([...steady, 149])).anomalies, []);
  assert.deepEqual(flaggedIds(detectAnomalies(expenses([...steady, 150]))), ['Food-6']);
});

test('ignores large amounts that are normal for a category that varies a lot', () => {
  // Average 100, standard deviation 90, so the threshold is 280
  const varied = [10, 190, 10, 190, 10, 190];
  assert.deepEqual(detectAnomalies(expenses([...varied, 280])).anomalies, []);
  assert.deepEqual(flaggedIds(detectAnomalies(expenses([...varied, 281]))), ['Food-7']);
});

test('keeps a spike out of the average so the next one is caught too', () => {
  const report = detectAnomalies(expenses([100, 100, 100, 100, 100, 1000, 1000]));
  assert.deepEqual(flaggedIds(report), ['Food-7', 'Food-6']);
  assert.equal(report.categoryStats[0].average, 100);
  assert.equal(report.categoryStats[0].count, 5);
});

test('compares each expense only with its own category', () => {
  const food = expenses([100, 100, 100, 100, 100, 1000]);
  const rent = expenses([9000, 9000, 9000, 9000, 9000, 9000], 'Rent');
  assert.deepEqual(flaggedIds(detectAnomalies([...rent, ...food])), ['Food-6']);
});

test('uses date order whatever order the expenses arrive in', () => {
  const list = expenses([100, 100, 100, 100, 100, 1000]);
  assert.deepEqual(flaggedIds(detectAnomalies(list.reverse())), ['Food-6']);
});
