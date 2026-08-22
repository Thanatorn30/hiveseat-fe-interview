"use client";

import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Sidebar } from "./Sidebar";
import Footer from "./Footer";
import { getAdminMe } from "@/services/api/module/admin";

export function DashboardLayout({ children }) {
  return (
    <Root>
      <Sidebar />
      <MainContent>{children}</MainContent>
      <Footer />
    </Root>
  );
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #ffffff;
  min-width: 0;
  color: #111827;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  font-size: 14px;
  line-height: 1.5;
`;

const MainContent = styled.main`
  width: 100%;
  max-width: 1224px;
  margin: 0 auto;
  flex: 1;
  overflow: auto;
  @media (max-width: 1180px) {
    padding: 24px 20px;
  }
`;

export default DashboardLayout;
