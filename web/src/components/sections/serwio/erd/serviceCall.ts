export type ServiceCallStep = { label: string; tables: string[] };

/** How a service call moves, each step tied to the tables it involves; the first table gives the step its colour. */
export const SERVICE_CALL_STEPS: ServiceCallStep[] = [
  {
    label: 'Owner adds a location, its hours and an asset',
    tables: ['ASSET_OWNER', 'LOCATION', 'LOCATION_AVAILABILITY', 'SERVICE_OBJECT'],
  },
  {
    label: 'Owner creates an order; the asset gets a QR code',
    tables: ['SERVICE_ORDER', 'ORDER_STATUS_HISTORY', 'SERVICE_OBJECT_QR_CODE'],
  },
  {
    label: 'Company assigns a branch and a technician',
    tables: ['SERVICE_BRANCH', 'TECHNICIAN', 'ORDER_BRANCH_ASSIGNMENT', 'ORDER_TECHNICIAN_ASSIGNMENT'],
  },
  {
    label: 'Technician and owner agree on a visit time',
    tables: ['SERVICE_VISIT', 'VISIT_PROPOSAL', 'VISIT_TECHNICIAN'],
  },
  {
    label: 'Technician does the visit and confirms the QR label',
    tables: ['SERVICE_VISIT', 'SERVICE_OBJECT_QR_CODE'],
  },
  {
    label: 'Technician writes and finalises the report',
    tables: ['SERVICE_REPORT', 'REPORT_AUTHOR_HISTORY'],
  },
];
