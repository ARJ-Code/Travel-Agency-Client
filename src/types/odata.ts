import type { Filter as ODataFilter } from "odata-query";

// odata-query 8 types filters by entity; the filters of the pages are built
// by hand over expanded relations and backend names, so they stay untyped
export type Filter = ODataFilter<any>;
