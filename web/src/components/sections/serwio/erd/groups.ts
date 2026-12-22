export type ErdGroup = { id: string; label: string; color: string; tables: string[] };

/** Domain clusters, in the order they appear during the intro. */
export const GROUPS: ErdGroup[] = [
  { id: 'accounts', label: 'Accounts', color: '#f2f2f2', tables: ['USER_ACCOUNT'] },
  {
    id: 'companies',
    label: 'Companies & technicians',
    color: '#0a84ff',
    tables: ['SERVICE_COMPANY', 'SERVICE_BRANCH', 'TECHNICIAN', 'TECHNICIAN_BRANCH_HISTORY'],
  },
  {
    id: 'assets',
    label: 'Locations & objects',
    color: '#30d158',
    tables: [
      'ASSET_OWNER',
      'LOCATION',
      'LOCATION_AVAILABILITY',
      'SERVICE_OBJECT',
      'SERVICE_OBJECT_QR_CODE',
      'QR_REPLACEMENT_REQUEST',
      'COMPANY_OBJECT_SERVICE',
    ],
  },
  {
    id: 'orders',
    label: 'Orders',
    color: '#ff9f0a',
    tables: [
      'SERVICE_ORDER',
      'ORDER_BRANCH_ASSIGNMENT',
      'ORDER_TECHNICIAN_ASSIGNMENT',
      'ORDER_STATUS_HISTORY',
    ],
  },
  {
    id: 'visits',
    label: 'Visits',
    color: '#bf5af2',
    tables: ['SERVICE_VISIT', 'VISIT_TECHNICIAN', 'VISIT_PROPOSAL'],
  },
  {
    id: 'reports',
    label: 'Reports & files',
    color: '#ff453a',
    tables: [
      'SERVICE_REPORT',
      'REPORT_AUTHOR_HISTORY',
      'STORED_FILE',
      'SERVICE_OBJECT_FILE',
      'SERVICE_REPORT_FILE',
    ],
  },
];

/** Tables added to the Serwio schema after this layout was drawn. */
const OTHER_GROUP: ErdGroup = { id: 'other', label: 'Other', color: '#8d8d8d', tables: [] };

export function groupOf(table: string): ErdGroup {
  return GROUPS.find((g) => g.tables.includes(table)) ?? OTHER_GROUP;
}

/**
 * Hand-placed top-left corners (canvas units). Six columns 300 apart; SERVICE_ORDER sits in the
 * middle, USER_ACCOUNT above it because almost everything links to it.
 */
export const LAYOUT: Record<string, { x: number; y: number }> = {
  SERVICE_BRANCH: { x: 0, y: 20 },
  TECHNICIAN: { x: 0, y: 220 },
  TECHNICIAN_BRANCH_HISTORY: { x: 0, y: 420 },
  VISIT_TECHNICIAN: { x: 0, y: 640 },
  VISIT_PROPOSAL: { x: 0, y: 780 },
  SERVICE_COMPANY: { x: 342, y: 20 },
  ORDER_BRANCH_ASSIGNMENT: { x: 342, y: 200 },
  ORDER_TECHNICIAN_ASSIGNMENT: { x: 342, y: 400 },
  SERVICE_VISIT: { x: 342, y: 620 },
  USER_ACCOUNT: { x: 684, y: 0 },
  SERVICE_ORDER: { x: 684, y: 260 },
  SERVICE_REPORT: { x: 684, y: 560 },
  REPORT_AUTHOR_HISTORY: { x: 684, y: 860 },
  ASSET_OWNER: { x: 1026, y: 20 },
  COMPANY_OBJECT_SERVICE: { x: 1026, y: 200 },
  ORDER_STATUS_HISTORY: { x: 1026, y: 420 },
  SERVICE_REPORT_FILE: { x: 1026, y: 640 },
  LOCATION: { x: 1368, y: 0 },
  SERVICE_OBJECT: { x: 1368, y: 260 },
  STORED_FILE: { x: 1368, y: 620 },
  LOCATION_AVAILABILITY: { x: 1710, y: 0 },
  SERVICE_OBJECT_FILE: { x: 1710, y: 300 },
  SERVICE_OBJECT_QR_CODE: { x: 1710, y: 480 },
  QR_REPLACEMENT_REQUEST: { x: 1710, y: 790 },
};

export const TABLE_WIDTH = 288;
export const HEADER_HEIGHT = 28;
export const ROW_HEIGHT = 18;
