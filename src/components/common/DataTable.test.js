import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import DataTable from './DataTable';
import { SweetAlert } from '../../utils/sweetAlert';

const mockHasPermission = jest.fn(() => true);

jest.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ hasPermission: mockHasPermission }),
}));

jest.mock('../../utils/sweetAlert', () => ({
  SweetAlert: { confirm: jest.fn(() => Promise.resolve({ isConfirmed: true })) },
}));

const columns = [
  { id: 'name', label: 'Name', field: 'name', sortable: true },
  { id: 'owner', label: 'Owner', field: 'owner.name' },
  { id: 'amount', label: 'Amount', field: 'amount', format: (value) => `$${value}` },
];
const rows = [{ id: 1, name: 'Acme', owner: { name: 'Amar' }, amount: 25 }];

let container;
let root;

const renderTable = async (props) => {
  await act(async () => root.render(<DataTable {...props} />));
};
const button = (label) => [...document.body.querySelectorAll('button,[role="button"],[role="menuitem"]')]
  .find((element) => element.getAttribute('aria-label') === label || element.textContent.includes(label));
const click = async (element) => act(async () => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  jest.clearAllMocks();
  mockHasPermission.mockReturnValue(true);
  SweetAlert.confirm.mockResolvedValue({ isConfirmed: true });
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await renderTable({ columns, rows });
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

test('renders configured fields and requests server-side sorting', async () => {
  expect(container.textContent).toContain('Acme');
  expect(container.textContent).toContain('Amar');
  expect(container.textContent).toContain('$25');
  const onSort = jest.fn();
  await renderTable({ columns, rows, sort: { field: 'name', direction: 'asc' }, onSort });
  await click(button('Name'));
  expect(onSort).toHaveBeenCalledWith('name');
});

test('shows distinct filtered and retryable error states', async () => {
  await renderTable({ columns, rows: [], hasActiveFilters: true });
  expect(container.textContent).toContain('No records match your search or filters');
  const onRetry = jest.fn();
  await renderTable({ columns, rows: [], error: 'Request failed', onRetry });
  expect(container.textContent).toContain('Request failed');
  await click(button('Retry'));
  expect(onRetry).toHaveBeenCalledTimes(1);
  await renderTable({ columns, rows: [], loading: true });
  expect(container.querySelector('table').getAttribute('aria-busy')).toBe('true');
});

test('confirms destructive actions and calls their handlers', async () => {
  const onDelete = jest.fn();
  const actions = [
    { id: 'view', label: 'View', icon: <span>V</span>, permission: 'item-view', onClick: jest.fn() },
    { id: 'delete', label: 'Delete', icon: <span>D</span>, permission: 'item-delete', danger: true, confirm: true, onClick: onDelete },
  ];
  await renderTable({ columns, rows, rowActions: actions, maxInlineActions: 0 });
  await click(button('More actions'));
  await click(button('Delete'));
  await act(async () => Promise.resolve());
  expect(onDelete).toHaveBeenCalledWith(rows[0]);
  expect(SweetAlert.confirm).toHaveBeenCalled();
});

test('hides denied or conditionally unavailable actions', async () => {
  mockHasPermission.mockImplementation((permission) => permission !== 'item-delete');
  const actions = [
    { id: 'view', label: 'View', icon: <span>V</span>, permission: 'item-view' },
    { id: 'delete', label: 'Delete', icon: <span>D</span>, permission: 'item-delete' },
    { id: 'approve', label: 'Approve', icon: <span>A</span>, visible: (row) => row.approved === true },
  ];
  await renderTable({ columns, rows, rowActions: actions });
  expect(button('View')).toBeDefined();
  expect(button('More actions')).toBeUndefined();
});

test('selects rows and reports selected count', async () => {
  const onSelectionChange = jest.fn();
  await renderTable({ columns, rows, selectable: true, selectedIds: [], onSelectionChange });
  await click(container.querySelector('input[aria-label="Select row 1"]'));
  expect(onSelectionChange).toHaveBeenCalledWith([1]);
  await renderTable({ columns, rows, selectable: true, selectedIds: [1], onSelectionChange });
  expect(container.textContent).toContain('1 selected');
});
