/** Where a data table came from. Every file in data/ exports SOURCES (checked by tests). */
export interface DataSource {
  title: string;
  publisher: string;
  url: string;
  /** YYYY-MM-DD — the date the page was actually opened. */
  accessed: string;
  /** Which fields of the table this source supplies. */
  fields: string[];
}
