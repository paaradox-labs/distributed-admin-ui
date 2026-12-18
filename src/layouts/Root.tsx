import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { self } from "../http/api";
import { useAuthStore } from "../store";
import { AxiosError } from "axios";

const getSelf = async () => {
  const { data } = await self();
  return data;
};

const Root = () => {
  const { user, setUser } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ["self"],
    queryFn: getSelf,
    retry: (failureCount: number, error) => {
      if (
        error instanceof AxiosError &&
        error.response?.status !== undefined &&
        error.response.status >= 400
      ) {
        return false;
      }
      return failureCount < 2;
    },
    retryDelay: 500,
  });

  useEffect(() => {
    if (data) {
      setUser(data);
    }
  }, [data, setUser]);

  if (isLoading || (data && !user)) {
    return null;
  }

  return <Outlet />;
};

export default Root;
