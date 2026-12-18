import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "antd/dist/reset.css";
import "./index.css";
import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { ConfigProvider } from "antd";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 0,
      staleTime: 0,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#a63323",
            colorLink: "#943323",
            colorBgLayout: "#f8f5ef",
            colorBgContainer: "#fffdf8",
            colorBorder: "#e7e0d5",
            colorBorderSecondary: "#e7e0d5",
            colorText: "#25221e",
            borderRadius: 9,
            controlHeight: 36,
            fontFamily: "system-ui, -apple-system, sans-serif",
          },
          components: {
            Layout: { headerBg: "#fffdf8", siderBg: "#fffdf8" },
            Menu: { itemSelectedBg: "#f6e8df", itemSelectedColor: "#943323" },
            Table: { headerBg: "#f2ede4" },
          },
        }}
      >
        <RouterProvider router={router} />
      </ConfigProvider>
    </QueryClientProvider>
  </StrictMode>,
);
