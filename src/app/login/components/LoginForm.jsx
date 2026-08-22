"use client";

import React, { useState } from "react";
import IconButton from "@mui/material/IconButton";
import OutlinedInput from "@mui/material/OutlinedInput";
import InputLabel from "@mui/material/InputLabel";
import InputAdornment from "@mui/material/InputAdornment";
import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Button from '@mui/material/Button';
import styled from "styled-components";

const SectionContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100%;
  padding: 24px 20px;
  /* background-color: #fedd2b; */
`;

const FormContainer = styled.form`
  width: fit-content;
  display: flex;
  flex-direction: column;
  align-items: center;  
  gap: 16px;
  padding: 24px;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  @media (max-width: 768px) {
    padding: 24px 20px;
  }
  /* box-shadow: 0px 1px 2px 0px rgba(5, 10, 18, 0.419); */
  
  /* Override Material-UI input styles for dark mode */
  .MuiOutlinedInput-root,
  .MuiTextField-root .MuiOutlinedInput-root {
    color-scheme: light !important;
    background-color: #ffffff !important;
    color: #111827 !important;
    -webkit-appearance: none;
    appearance: none;
    
    input,
    textarea {
      color: #111827 !important;
      -webkit-text-fill-color: #111827 !important;
      background-color: transparent !important;
      
      &::placeholder {
        color: #9ca3af !important;
        -webkit-text-fill-color: #9ca3af !important;
        opacity: 1;
      }
    }
    
    .MuiOutlinedInput-notchedOutline {
      border-color: rgba(0, 0, 0, 0.23);
    }
    
    &:hover .MuiOutlinedInput-notchedOutline {
      border-color: rgba(0, 0, 0, 0.87);
    }
    
    &.Mui-focused {
      background-color: #ffffff !important;
      
      .MuiOutlinedInput-notchedOutline {
        border-color: #1976d2;
      }
    }
    
    @media (prefers-color-scheme: dark) {
      color-scheme: light !important;
      background-color: #ffffff !important;
      background: #ffffff !important;
      color: #111827 !important;
      
      input,
      textarea {
        color: #111827 !important;
        -webkit-text-fill-color: #111827 !important;
        background-color: transparent !important;
        background: transparent !important;
        
        &::placeholder {
          color: #9ca3af !important;
          -webkit-text-fill-color: #9ca3af !important;
          opacity: 1;
        }
      }
      
      .MuiOutlinedInput-notchedOutline {
        border-color: rgba(0, 0, 0, 0.23) !important;
      }
      
      &:hover {
        background-color: #ffffff !important;
        background: #ffffff !important;
        
        .MuiOutlinedInput-notchedOutline {
          border-color: rgba(0, 0, 0, 0.87) !important;
        }
      }
      
      &.Mui-focused {
        background-color: #ffffff !important;
        background: #ffffff !important;
        
        .MuiOutlinedInput-notchedOutline {
          border-color: #1976d2 !important;
        }
      }
    }
  }
  
  .MuiInputLabel-root {
    color: rgba(0, 0, 0, 0.6) !important;
    
    &.Mui-focused {
      color: #1976d2 !important;
    }
    
    @media (prefers-color-scheme: dark) {
      color: rgba(0, 0, 0, 0.6) !important;
      
      &.Mui-focused {
        color: #1976d2 !important;
      }
    }
  }
  
  @media (max-width: 768px) {
    .MuiOutlinedInput-root input,
    .MuiTextField-root .MuiOutlinedInput-root input {
      font-size: 16px !important;
    }
  }
`;

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleMouseUpPassword = (event) => {
    event.preventDefault();
  };

  return (
    <SectionContainer>
      <FormContainer>
        Login
        <FormControl sx={{ m: 1, width: "400px" }} variant="outlined">
          <TextField
            id="outlined-email"
            label="Email"
            type="email"
          />
        </FormControl>
        <FormControl sx={{ m: 1, width: "400px" }} variant="outlined">
          <InputLabel htmlFor="outlined-adornment-password">
            Password
          </InputLabel>
          <OutlinedInput
            id="outlined-adornment-password"
            type={showPassword ? "text" : "password"}
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={
                    showPassword ? "hide the password" : "display the password"
                  }
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  onMouseUp={handleMouseUpPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
            label="Password"
          />
        </FormControl>
        <Button variant="contained">Contained</Button>

      </FormContainer>
    </SectionContainer>
  );
}

export default LoginForm;
