const { afterEach, mock, test } = require('node:test');
const assert = require('node:assert/strict');
const Transaction = require('../models/Transaction');
const { getTransactions } = require('../controllers/transactionController');

afterEach(() => mock.restoreAll());

// Runs a search with the database stubbed out and returns the title pattern it would use
async function searchPattern(search) {
  const find = mock.method(Transaction, 'find', () => ({ sort: async () => [] }));
  const res = { status: mock.fn(() => res), json: mock.fn() };
  await getTransactions({ query: { search }, user: { _id: 'user-1' } }, res);

  assert.equal(res.status.mock.callCount(), 0, 'search should not return an error');
  return find.mock.calls[0].arguments[0].$or[0].title;
}

test('searches containing special characters match them literally', async () => {
  for (const search of ['(', '[', '*', '\\', 'Pizza (large)', 'C++', '$5.00?']) {
    assert.match(`Paid for ${search} today`, await searchPattern(search));
  }
});

test('a dot matches only a dot, not any character', async () => {
  const pattern = await searchPattern('4.5');
  assert.match('Loan at 4.5%', pattern);
  assert.doesNotMatch('Order 415', pattern);
});

test('searches still ignore case and surrounding spaces', async () => {
  assert.match('Weekly Groceries', await searchPattern('  groc '));
});
