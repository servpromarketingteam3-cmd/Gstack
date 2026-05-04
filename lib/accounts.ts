export interface AccountConfig {
  id: string;
  name: string;
  shortName: string;
}

export const ACCOUNTS: AccountConfig[] = [
  {
    id: "6143156419",
    name: "Arlington Heights / Prospect Heights",
    shortName: "Arlington Heights",
  },
  {
    id: "7632789831",
    name: "Elmhurst",
    shortName: "Elmhurst",
  },
  {
    id: "6605815791",
    name: "La Grange Park / North Riverside",
    shortName: "La Grange Park",
  },
  {
    id: "9657301243",
    name: "SERVPRO of Lombard / Addison",
    shortName: "Lombard / Addison",
  },
];

export const ACCOUNT_IDS = ACCOUNTS.map((a) => a.id);
