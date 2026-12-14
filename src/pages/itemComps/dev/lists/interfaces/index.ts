/** Some of a list's items under one name, such as a sub department: how many there are, and how many are ticked. */
export interface ItemTag {
  name: string;
  total: number;
  on: number;
}

/** A tag for how its items were found. */
export interface FoundTag extends ItemTag {
  codes: string[];
}
