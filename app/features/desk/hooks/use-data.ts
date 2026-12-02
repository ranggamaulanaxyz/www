import { useRouteLoaderData } from "react-router";
import type { clientLoader } from "../routes/desk";

export function useDeskData() {
  return useRouteLoaderData<typeof clientLoader>("features/desk/routes/desk");
}
