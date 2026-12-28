import { useEffect } from "react";

const BASE = "Zior Ezedin, software and machine learning engineer";

export const useTitle = (page) => {
  useEffect(() => {
    document.title = page ? `${page} | Zior Ezedin` : BASE;
  }, [page]);
};
