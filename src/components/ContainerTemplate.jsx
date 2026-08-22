"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import Sidenav from "./Sidenav";
import {
  Stack,
  TextField,
  Button,
  InputAdornment,
  Pagination,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PersonIcon from "@mui/icons-material/Person";
import AddIcon from "@mui/icons-material/Add";

const HeaderContainer = styled.div`
  width: 100%;
  height: auto;
`;

const TitlePage = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: #000000;
`;

const ColumnContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  min-height: 100vh;
  padding: 32px;
`;

const ContentContainer = styled.div`
  width: 100%;
  height: 100%;
`;

function ContainerTemplate({
  children,
  title,
  addPath = "",
  openSearch = false,
  addButton = true,
  openPagination = true
}) {
  
  const router = useRouter();
  return (
    <div className="d-flex flex-row">
      <Sidenav />
      <ColumnContainer>
        <HeaderContainer>
          <TitlePage>{title}</TitlePage>
        </HeaderContainer>
        <div className="d-flex flex-row justify-content-between">
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            sx={{ width: "100%" }}
          >
            {openSearch && (
              <>
                <TextField
                  size="small"
                  label="Search"
                  variant="outlined"
                  sx={{ minWidth: 240 }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <TextField
                  size="small"
                  label="User ID"
                  variant="outlined"
                  sx={{ minWidth: 180 }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </>
            )}
          </Stack>
          {addButton && (
            <Button
              onClick={() => router.push(addPath)}
              variant="contained"
              startIcon={<AddIcon />}
            >
              Add
            </Button>
          )}
        </div>

        <ContentContainer>{children}</ContentContainer>
        
      </ColumnContainer>
    </div>
  );
}

export default ContainerTemplate;
