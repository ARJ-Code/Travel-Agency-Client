import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { usePagination } from "./pagination";

describe("usePagination", () => {
  it("asks for the page with $top, $skip and $count", () => {
    const { result } = renderHook(() => usePagination(20));

    act(() => result.current.onChange(3, 20));

    expect(result.current.query).toEqual({ top: 20, skip: 40, count: true });
  });

  it("goes back to the first page when the page size changes", () => {
    const { result } = renderHook(() => usePagination(10));

    act(() => result.current.onChange(4, 10));
    act(() => result.current.onChange(4, 50));

    expect(result.current.current).toBe(1);
    expect(result.current.query).toEqual({ top: 50, skip: 0, count: true });
  });

  it("goes back to the first page when the filters change", () => {
    const { result, rerender } = renderHook(
      ({ filters }) => usePagination(10, filters),
      { initialProps: { filters: "search=a" } }
    );

    act(() => result.current.onChange(5, 10));
    rerender({ filters: "search=b" });

    expect(result.current.current).toBe(1);
  });

  it("moves to the last page when the current one was emptied", () => {
    const { result } = renderHook(() => usePagination(10));

    act(() => result.current.onChange(3, 10));
    act(() => result.current.onLoaded(0, 15));

    expect(result.current.total).toBe(15);
    expect(result.current.current).toBe(2);
  });
});
