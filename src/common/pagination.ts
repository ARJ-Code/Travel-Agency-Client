import { useState } from "react";
import { PageQuery } from "../types/api";

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// Server side pagination of an OData list: the API gives 50 elements without
// $top and at most 100 with it, so every list asks for its page (query) and
// keeps the total that comes with $count=true (setTotal).
//
// resetKey: when it changes (the search or the filters), back to the first
// page in the same render, so the list is never loaded with the old page.
export const usePagination = (initialPageSize = 10, resetKey = "") => {
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);

  const [lastKey, setLastKey] = useState(resetKey);
  if (lastKey !== resetKey) {
    setLastKey(resetKey);
    setCurrent(1);
  }

  const query: PageQuery = {
    top: pageSize,
    skip: (current - 1) * pageSize,
    count: true,
  };

  const onChange = (page: number, size: number) => {
    if (size !== pageSize) {
      setPageSize(size);
      setCurrent(1);
    } else setCurrent(page);
  };

  // after deleting the last element of the last page, go to the new last one
  const onLoaded = (length: number, newTotal: number) => {
    setTotal(newTotal);
    if (length === 0 && current > 1 && newTotal > 0)
      setCurrent(Math.ceil(newTotal / pageSize));
  };

  return { current, pageSize, total, query, onChange, onLoaded };
};
