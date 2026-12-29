// The people in the prototype. The password is ours: the prototype has none.
const password = 'demo1234';

export const users = [
  {
    id: 1,
    name: 'Alex Sample',
    email: 'alex.sample@example.com',
    password,
    employee_id: '2041',
    roles: ['driver', 'dispatcher', 'warehouse'],
  },
  {
    id: 2,
    name: 'Chris Customer',
    email: 'chris@example.com',
    password,
    account_no: 'CUST-000201',
    company: 'Example Sales Inc.',
    roles: ['customer'],
  },
  { id: 3, name: 'Morgan Manager', email: 'morgan@example.com', password, roles: ['management'] },
];
