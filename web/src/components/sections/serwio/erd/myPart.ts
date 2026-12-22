export type MyPartItem = { label: string; tables?: string[] | '*' };

/** "My part" - what Maciej built, each item tied to the tables it covers ('*' = whole schema). */
export const MY_PART: MyPartItem[] = [
  { label: 'Requirements specification & glossary', tables: '*' },
  { label: 'Data model (this ERD)', tables: '*' },
  { label: 'Authentication', tables: ['USER_ACCOUNT'] },
  { label: "Owners' locations and assets", tables: ['ASSET_OWNER', 'LOCATION', 'SERVICE_OBJECT'] },
  {
    label: 'Companies, branches and technicians',
    tables: ['SERVICE_COMPANY', 'SERVICE_BRANCH', 'TECHNICIAN', 'TECHNICIAN_BRANCH_HISTORY'],
  },
  { label: 'Weekly location availability', tables: ['LOCATION_AVAILABILITY'] },
  { label: 'Order creation', tables: ['SERVICE_ORDER'] },
  { label: "Integrating the team's work through pull requests" },
];

export const tablesOf = (item: MyPartItem, allTables: string[]) =>
  item.tables === '*' ? allTables : (item.tables ?? []);
