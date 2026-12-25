"use client";

import { useEffect } from "react";
import { useCart } from "@/hooks/useCart";
import type { DepartmentLabel, SemesterNumber } from "@/types/academic";

export function SelectionContextTracker({
  department,
  semester,
}: {
  department?: DepartmentLabel;
  semester?: SemesterNumber;
}) {
  const { setSelectionHint } = useCart();

  useEffect(() => {
    setSelectionHint({ department, semester });
  }, [department, semester, setSelectionHint]);

  return null;
}
