// import React from "react";
import { getIn } from "formik";
import styled from "styled-components";
import {
  Switch as MuiSwitch,
  Checkbox as MuiCheckbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import React from "react";

const AppInput = ({
  formik = null,
  lang = "",
  name,
  label,
  type = "text",
  placeholder,
  required = false,
  disabled = false,
  descLabel,
  data = [],
  value: valueProp,
  onChange: onChangeProp,
  imageField,
  supportInfo,
  showPasswordToggle = false,
  accept,
}) => {
  const fieldName = lang ? `${lang}.${name}` : name;
  const uncontrolledDefault =
    type === "switch" || type === "checkbox" ? false : "";
  const [passwordVisible, setPasswordVisible] = React.useState(false);

  const formikValue = getIn(formik?.values, fieldName, uncontrolledDefault);
  const error = getIn(formik?.errors, fieldName);
  const touched = getIn(formik?.touched, fieldName);
  const invalid = Boolean(touched) && Boolean(error);
  const errorText = invalid ? String(error) : "";

  // ใช้ local state สำหรับ text/textarea/number inputs เพื่อลด lag
  const isTextInput = type === "text" || type === "textarea";
  const isNumberInput = type === "number";
  const [localInputValue, setLocalInputValue] = React.useState(
    typeof valueProp !== "undefined" ? valueProp : formikValue ?? ""
  );
  const numberInputRef = React.useRef(null);
  
  // Sync local state กับ formik value เมื่อ formik value เปลี่ยนจากภายนอก (เช่น reset form)
  const prevFormikValueRef = React.useRef(formikValue);
  React.useEffect(() => {
    if ((isTextInput || isNumberInput) && prevFormikValueRef.current !== formikValue) {
      prevFormikValueRef.current = formikValue;
      setLocalInputValue(formikValue ?? "");
    }
  }, [formikValue, isTextInput, isNumberInput]);

  // Debounced setValue for formik
  const debouncedSetValueRef = React.useRef(null);
  const numberDebouncedSetValueRef = React.useRef(null);
  const setValue = React.useCallback((val) => {
    if (typeof onChangeProp === "function") {
      onChangeProp(val);
    } else if (formik && typeof formik.setFieldValue === "function") {
      formik.setFieldValue(fieldName, val);
    }
  }, [onChangeProp, formik, fieldName]);

  // Handle change สำหรับ text inputs - update local state ทันที และ debounce sync กับ formik
  const handleTextChange = React.useCallback((e) => {
    const val = e.target.value;
    setLocalInputValue(val);
    
    // Debounce การ sync กับ formik
    if (debouncedSetValueRef.current) {
      clearTimeout(debouncedSetValueRef.current);
    }
    debouncedSetValueRef.current = setTimeout(() => {
      setValue(val);
    }, 200); // 200ms debounce
  }, [setValue]);

  // Handle change สำหรับ number inputs - update local state ทันที และ sync กับ formik (debounce สั้นๆ)
  const handleNumberChange = React.useCallback((e) => {
    const val = e.target.value;
    setLocalInputValue(val);
    
    // Debounce การ sync กับ formik แต่ใช้เวลาสั้น (50ms) เพื่อให้ responsive
    if (numberDebouncedSetValueRef.current) {
      clearTimeout(numberDebouncedSetValueRef.current);
    }
    numberDebouncedSetValueRef.current = setTimeout(() => {
      setValue(val);
    }, 50); // 50ms debounce
  }, [setValue]);

  // Handle blur สำหรับ number inputs - validate ค่าให้ไม่ติดลบ
  const handleNumberBlur = React.useCallback((e) => {
    // Clear pending debounce และ sync ทันที
    if (numberDebouncedSetValueRef.current) {
      clearTimeout(numberDebouncedSetValueRef.current);
    }
    
    const val = e.target.value;
    const numValue = parseFloat(val);
    
    // ถ้าค่าเป็น NaN หรือติดลบ ให้ตั้งเป็น 0
    if (val !== "" && (isNaN(numValue) || numValue < 0)) {
      const finalValue = "0";
      setLocalInputValue(finalValue);
      setValue(finalValue);
    } else {
      // Sync ค่าปัจจุบันกับ formik
      setValue(val);
    }
    
    if (formik?.handleBlur) {
      formik.handleBlur(e);
    }
  }, [setValue, formik]);

  // Handle blur สำหรับ text inputs - sync ทันทีกับ formik
  const handleTextBlur = React.useCallback((e) => {
    // Clear pending debounce และ sync ทันที
    if (debouncedSetValueRef.current) {
      clearTimeout(debouncedSetValueRef.current);
    }
    setValue(localInputValue);
    if (formik?.handleBlur) {
      formik.handleBlur(e);
    }
  }, [setValue, localInputValue, formik]);
  
  // Cleanup debounce timer on unmount
  React.useEffect(() => {
    return () => {
      if (debouncedSetValueRef.current) {
        clearTimeout(debouncedSetValueRef.current);
      }
      if (numberDebouncedSetValueRef.current) {
        clearTimeout(numberDebouncedSetValueRef.current);
      }
    };
  }, []);

  // Cleanup event listener เมื่อ component unmount
  React.useEffect(() => {
    return () => {
      if (numberInputRef.current && numberInputRef.current._wheelCleanup) {
        numberInputRef.current._wheelCleanup();
        numberInputRef.current = null;
      }
    };
  }, []);

  const formikFieldProps =
    formik && typeof formik.getFieldProps === "function"
      ? formik.getFieldProps(fieldName)
      : {};
  const isControlled =
    typeof valueProp !== "undefined" && typeof onChangeProp === "function";
  const displayValue = isControlled ? valueProp : formik ? formikValue : localInputValue;

  const renderLabel = () => {
    const hasLabel = Boolean(label);
    const hasDescription = Boolean(descLabel);

    if (!hasLabel && !hasDescription) return null;

    return (
      <LabelWrapper>
        {hasLabel ? (
          <LabelText>
            {label}
            {required ? <RequiredMark>*</RequiredMark> : null}
          </LabelText>
        ) : null}
        {hasDescription ? (
          <DescriptionText>{descLabel}</DescriptionText>
        ) : null}
      </LabelWrapper>
    );
  };

  const rawValue =
    typeof valueProp !== "undefined" ? valueProp : displayValue ?? "";
  const stringValue =
    rawValue === null || typeof rawValue === "undefined"
      ? ""
      : String(rawValue);

  // สำหรับ text/number inputs ใช้ local state
  const inputValue = (isTextInput || isNumberInput) ? String(localInputValue ?? "") : stringValue;

  const baseInputProps = {
    name: fieldName,
    placeholder,
    disabled,
    value: inputValue,
    onChange: isTextInput ? handleTextChange : isNumberInput ? handleNumberChange : (e) => setValue(e.target.value),
    onBlur: isTextInput ? handleTextBlur : isNumberInput ? handleNumberBlur : formikFieldProps.onBlur,
    ...(isNumberInput && { min: "0" }),
  };

  const renderErrorText = () =>
    invalid ? <InputError>{errorText}</InputError> : null;

  // Callback ref สำหรับ number input
  const handleNumberInputRef = React.useCallback((element) => {
    if (element) {
      // Cleanup element เก่าก่อน (ถ้ามี)
      if (numberInputRef.current && numberInputRef.current._wheelCleanup) {
        numberInputRef.current._wheelCleanup();
      }
      
      numberInputRef.current = element;
      
      // เพิ่ม event listener สำหรับ wheel event
      // ป้องกันการเปลี่ยนค่า number ด้วย wheel เฉพาะเมื่อ input อยู่ในสถานะ focus
      const handleWheel = (e) => {
        // ตรวจสอบว่า input อยู่ในสถานะ focus หรือไม่
        if (document.activeElement === element) {
          // ถ้า focus อยู่แล้ว ให้ป้องกันการเปลี่ยนค่า number
        e.preventDefault();
        e.stopPropagation();
        }
        // ถ้าไม่ได้ focus ให้อนุญาตให้ scroll หน้าจอได้ตามปกติ
      };
      
      element.addEventListener("wheel", handleWheel, { passive: false });
      
      // เก็บ cleanup function ไว้ใน element
      element._wheelCleanup = () => {
        element.removeEventListener("wheel", handleWheel);
        delete element._wheelCleanup;
      };
    } else {
      // Cleanup เมื่อ element ถูก unmount
      if (numberInputRef.current && numberInputRef.current._wheelCleanup) {
        numberInputRef.current._wheelCleanup();
      }
      numberInputRef.current = null;
    }
  }, []);

  const renderBasicInput = (inputType = "text", extraProps = {}) => {
    // สำหรับ number input เพิ่ม callback ref เพื่อป้องกัน scroll wheel
    const finalProps = inputType === "number" && isNumberInput
      ? { ...baseInputProps, ...extraProps, ref: handleNumberInputRef }
      : { ...baseInputProps, ...extraProps };
    
    // สำหรับ date input ให้แสดง icon ปฏิทินและ placeholder
    if (inputType === "date") {
      // ตรวจสอบว่ามีค่าหรือไม่ (date input จะเป็น string ว่างหรือวันที่)
      const hasValue = Boolean(inputValue && inputValue.trim() !== "");
      return (
        <>
          <DateInputWrapper>
            <StyledInput
              {...finalProps}
              type={inputType}
              $invalid={invalid}
              data-placeholder={placeholder || ""}
              $hasValue={hasValue}
            />
            {!hasValue && placeholder && (
              <DatePlaceholder>{placeholder}</DatePlaceholder>
            )}
            <DateIcon>
              <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                <g fill="none">
                  <path fill="#ddd" d="M2 9c0-1.886 0-2.828.586-3.414S4.114 5 6 5h12c1.886 0 2.828 0 3.414.586S22 7.114 22 9c0 .471 0 .707-.146.854C21.707 10 21.47 10 21 10H3c-.471 0-.707 0-.854-.146C2 9.707 2 9.47 2 9"></path>
                  <path fill="#ddd" fillRule="evenodd" d="M2 18c0 1.886 0 2.828.586 3.414S4.114 22 6 22h12c1.886 0 2.828 0 3.414-.586S22 19.886 22 18v-5c0-.471 0-.707-.146-.854C21.707 12 21.47 12 21 12H3c-.471 0-.707 0-.854.146C2 12.293 2 12.53 2 13zm5-3c0-.471 0-.707.146-.854C7.293 14 7.53 14 8 14h2c.471 0 .707 0 .854.146c.146.147.146.383.146.854s0 .707-.146.854C10.707 16 10.47 16 10 16H8c-.471 0-.707 0-.854-.146C7 15.707 7 15.47 7 15m.146 3.146C7 18.293 7 18.53 7 19s0 .707.146.854C7.293 20 7.53 20 8 20h2c.471 0 .707 0 .854-.146C11 19.707 11 19.47 11 19s0-.707-.146-.854C10.707 18 10.47 18 10 18H8c-.471 0-.707 0-.854.146M13 15c0-.471 0-.707.146-.854C13.293 14 13.53 14 14 14h2c.471 0 .707 0 .854.146c.146.147.146.383.146.854s0 .707-.146.854C16.707 16 16.47 16 16 16h-2c-.471 0-.707 0-.854-.146C13 15.707 13 15.47 13 15m.146 3.146C13 18.293 13 18.53 13 19s0 .707.146.854c.147.146.383.146.854.146h2c.471 0 .707 0 .854-.146C17 19.707 17 19.47 17 19s0-.707-.146-.854C16.707 18 16.47 18 16 18h-2c-.471 0-.707 0-.854.146" clipRule="evenodd"></path>
                  <path stroke="#ddd" strokeLinecap="round" strokeWidth={2} d="M7 3v3m10-3v3"></path>
                </g>
              </svg>
            </DateIcon>
          </DateInputWrapper>
          {renderErrorText()}
        </>
      );
    }
    
    return (
    <>
      <StyledInput
          {...finalProps}
        type={inputType}
        $invalid={invalid}
      />
      {renderErrorText()}
    </>
  );
  };

  const renderTextareaInput = () => (
    <>
      <StyledTextarea
        {...baseInputProps}
        rows={3}
        $invalid={invalid}
      />
      {renderErrorText()}
    </>
  );

  const renderPasswordInput = () => {
    if (!showPasswordToggle) {
      return renderBasicInput("password");
    }

    return (
      <>
        <InputWrapper>
          <StyledInput
            {...baseInputProps}
            type={passwordVisible ? "text" : "password"}
            $invalid={invalid}
            $hasToggle
          />
          <TogglePasswordButton
            type="button"
            onClick={() => setPasswordVisible((prev) => !prev)}
            aria-label={passwordVisible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
          >
            {passwordVisible ? (
              <Visibility fontSize="small" />
            ) : (
              <VisibilityOff fontSize="small" />
            )}
          </TogglePasswordButton>
        </InputWrapper>
        {renderErrorText()}
      </>
    );
  };

  const renderInput = () => {
    switch (type) {
      case "alttext":
        return (
          <>
            <AiSuggestion
              value={valueProp ?? displayValue ?? null}
              onChange={(val) => setValue(val)}
              formik={formik}
              imageField={imageField}
              supportInfo={supportInfo}
              disabled={disabled}
            />
            {renderErrorText()}
          </>
        );
      case "textarea":
        return renderTextareaInput();
      case "number":
        return renderBasicInput("number", { inputMode: "numeric" });
      case "date":
        return renderBasicInput("date");
      case "year":
        return renderBasicInput("number", {
          inputMode: "numeric",
          min: 1900,
          max: new Date().getFullYear() + 10,
          placeholder: placeholder || "ปี",
        });
      case "select": {
        const options = Array.isArray(data) ? data : [];
        const optionEntries = options.map((opt) => ({
          key: String(opt.id),
          value: opt.id,
          label: opt.name ?? opt.id,
          disabled: opt.disabled || false, // รองรับ disabled property
        }));
        const optionMap = new Map(
          optionEntries.map((entry) => [entry.key, entry.value])
        );
        const safeKey = optionMap.has(stringValue) ? stringValue : "";
        const [isOpen, setIsOpen] = React.useState(false);

        return (
          <>
            <SelectWrapper>
              <StyledSelect
                name={fieldName}
                value={safeKey}
                onChange={(event) => {
                  const nextKey = event.target.value;
                  if (nextKey === "") {
                    setValue("");
                    return;
                  }
                  const resolved = optionMap.get(nextKey);
                  setValue(
                    typeof resolved === "undefined" ? "" : resolved
                  );
                  setIsOpen(false);
                }}
                onFocus={() => setIsOpen(true)}
                onBlur={(e) => {
                  setIsOpen(false);
                  if (formikFieldProps.onBlur) {
                    formikFieldProps.onBlur(e);
                  }
                }}
                disabled={disabled}
                $invalid={invalid}
                $isOpen={isOpen}
              >
                <option value="" disabled >
                  {placeholder || label || "เลือกตัวเลือก"}
                </option>
                {optionEntries.map((entry) => (
                  <option key={entry.key} value={entry.key} disabled={entry.disabled}>
                    {entry.label}
                  </option>
                ))}
              </StyledSelect>
              <SelectArrowIcon $isOpen={isOpen}>
                <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                  <path 
                    fill="none" 
                    stroke="#d7d7d7" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="m6 15l6-6l6 6"
                  />
                </svg>
              </SelectArrowIcon>
            </SelectWrapper>
            {renderErrorText()}
          </>
        );
      }
      case "switch":
        return (
          <FormControl error={invalid} disabled={disabled}>
            <FormControlLabel
              control={
                <MuiSwitch
                  checked={Boolean(displayValue)}
                  onChange={(e) => setValue(e.target.checked)}
                />
              }
              label={label}
            />
            {descLabel ? <FormHelperText>{descLabel}</FormHelperText> : null}
            {invalid ? <FormHelperText>{errorText}</FormHelperText> : null}
          </FormControl>
        );
      case "checkbox":
        // สร้าง label ที่มี required mark ถ้า required
        const checkboxLabel = React.isValidElement(label) ? (
          React.cloneElement(label, {
            ...label.props,
            children: (
              <>
                {label.props.children}
                {required ? <RequiredMark>*</RequiredMark> : null}
              </>
            ),
          })
        ) : typeof label === "string" || typeof label === "number" ? (
          <>
            {label}
            {required ? <RequiredMark>*</RequiredMark> : null}
          </>
        ) : (
          <>
            {label}
            {required ? <RequiredMark>*</RequiredMark> : null}
          </>
        );
        
        return (
          <FormControl error={invalid} disabled={disabled}>
            <FormControlLabel
              control={
                <MuiCheckbox
                  checked={Boolean(displayValue)}
                  onChange={(e) => setValue(e.target.checked)}
                />
              }
              label={checkboxLabel}
            />
            {descLabel ? <FormHelperText>{descLabel}</FormHelperText> : null}
            {invalid ? <FormHelperText>{errorText}</FormHelperText> : null}
          </FormControl>
        );
      case "password":
        return renderPasswordInput();
      case "file":
        return (
          <>
            <StyledInput
              name={fieldName}
              placeholder={placeholder}
              disabled={disabled}
              type="file"
              accept={accept}
              onChange={(e) => {
                const file = e.target?.files?.[0] ?? null;
                setValue(file);
              }}
              onBlur={formikFieldProps.onBlur}
              $invalid={invalid}
            />
            {renderErrorText()}
          </>
        );
      case "text":
      default:
        return renderBasicInput("text");
    }
  };

  if (type === "switch" || type === "checkbox") {
    // กรณี switch และ checkbox ใช้ label บนตัวคอมโพเนนต์เองเพื่อ UX ที่ดีกว่า
    return <FieldWrapper>{renderInput()}</FieldWrapper>;
  }

  return (
    <FieldWrapper>
      {renderLabel()}
      {renderInput()}
    </FieldWrapper>
  );
};

const FieldWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const InputWrapper = styled.div`
  position: relative;
`;

const DateInputWrapper = styled.div`
  position: relative;
`;

const DatePlaceholder = styled.span`
  position: absolute;
  top: 50%;
  left: 16px;
  transform: translateY(-50%);
  pointer-events: none;
  color: #9ca3af !important;
  -webkit-text-fill-color: #9ca3af !important;
  font-size: 0.95rem;
  z-index: 1;
  user-select: none;
  
  @media (prefers-color-scheme: dark) {
    color: #9ca3af !important;
    -webkit-text-fill-color: #9ca3af !important;
  }
`;

const DateIcon = styled.div`
  position: absolute;
  top: 50%;
  right: 16px;
  transform: translateY(-50%);
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  
  svg {
    width: 24px;
    height: 24px;
  }
`;

const SelectWrapper = styled.div`
  position: relative;
`;

const SelectArrowIcon = styled.div`
  position: absolute;
  top: 50%;
  right: 16px;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
  transform: translateY(-50%) ${props => props.$isOpen ? 'rotate(0deg)' : 'rotate(180deg)'};
  
  svg {
    width: 24px;
    height: 24px;
  }
`;

const TogglePasswordButton = styled.button`
  position: absolute;
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #6b7280 !important;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #4a4a4a !important;
  }
  
  @media (prefers-color-scheme: dark) {
    color: #6b7280 !important;
    
    &:hover {
      color: #4a4a4a !important;
    }
  }
`;

const LabelWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const LabelText = styled.label`
  font-size: 0.9rem;
  color: #4a4a4a !important;
  -webkit-text-fill-color: #4a4a4a !important;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  
  @media (prefers-color-scheme: dark) {
    color: #4a4a4a !important;
    -webkit-text-fill-color: #4a4a4a !important;
  }
`;

const RequiredMark = styled.span`
  color: #dc2626 !important;
  -webkit-text-fill-color: #dc2626 !important;
  
  @media (prefers-color-scheme: dark) {
    color: #dc2626 !important;
    -webkit-text-fill-color: #dc2626 !important;
  }
`;

const DescriptionText = styled.span`
  font-size: 0.8rem;
  color: #6b7280 !important;
  -webkit-text-fill-color: #6b7280 !important;
  
  @media (prefers-color-scheme: dark) {
    color: #6b7280 !important;
    -webkit-text-fill-color: #6b7280 !important;
  }
`;

const InputError = styled.span`
  margin-top: 2px;
  font-size: 0.8rem;
  color: #b91c1c !important;
  -webkit-text-fill-color: #b91c1c !important;
  
  @media (prefers-color-scheme: dark) {
    color: #b91c1c !important;
    -webkit-text-fill-color: #b91c1c !important;
  }
`;

const sharedInputStyles = `
  width: 100%;
  border: 1px solid var(--border-color, #e5e7eb);
  border-radius: 12px;
  padding: 14px 16px;
  font-size: 0.95rem;
  outline: none;
  transition: border 0.2s ease, box-shadow 0.2s ease;
  
  /* ป้องกันการซูมอัตโนมัติเมื่อกด input บนมือถือ (iOS Safari) */
  @media (max-width: 768px) {
    font-size: 16px !important;
  }
  
  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode */
  color-scheme: light;
  -webkit-appearance: none;
  appearance: none;
  background-color: #ffffff !important;
  background: #ffffff !important;
  color: #4a4a4a !important;
  -webkit-text-fill-color: #4a4a4a !important;

  &:focus {
    border-color: #007fff;
    background-color: #ffffff !important;
    background: #ffffff !important;
    color: #4a4a4a !important;
    -webkit-text-fill-color: #4a4a4a !important;
  }

  &::placeholder {
    color: #9ca3af !important;
    -webkit-text-fill-color: #9ca3af !important;
    opacity: 1;
  }

  &:disabled {
    background-color: #f3f4f6 !important;
    background: #f3f4f6 !important;
    color: #6b7280 !important;
    -webkit-text-fill-color: #6b7280 !important;
    cursor: not-allowed;
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color-scheme: light !important;
    background-color: #ffffff !important;
    background: #ffffff !important;
    color: #4a4a4a !important;
    -webkit-text-fill-color: #4a4a4a !important;
    
    &::placeholder {
      color: #9ca3af !important;
      -webkit-text-fill-color: #9ca3af !important;
      opacity: 1;
    }
    
    &:focus {
      background-color: #ffffff !important;
      background: #ffffff !important;
      color: #4a4a4a !important;
      -webkit-text-fill-color: #4a4a4a !important;
    }
    
    &:disabled {
      background-color: #f3f4f6 !important;
      background: #f3f4f6 !important;
      color: #6b7280 !important;
      -webkit-text-fill-color: #6b7280 !important;
    }
  }
`;

const StyledInput = styled.input`
  max-height:48px;
  --border-color: ${({ $invalid }) => ($invalid ? "#fca5a5" : "#e5e7eb")};
  ${sharedInputStyles}
  padding-right: ${({ $hasToggle }) => ($hasToggle ? "48px" : "16px")};

  &[type="number"]::-webkit-outer-spin-button,
  &[type="number"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  &[type="number"] {
    appearance: textfield;
    -moz-appearance: textfield;
  }

  /* Date input styling */
  &[type="date"] {
    position: relative;
    padding: 14px 48px 14px 16px;
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;
    color-scheme: light !important;
    
    /* Reset native styling */
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    
    /* ให้ความสูงคงที่เหมือน input อื่น */
    min-height: 48px;
    line-height: 1.25;
    font-size: 0.95rem;
    
    /* ป้องกันการซูมอัตโนมัติเมื่อกด date input บนมือถือ */
    @media (max-width: 768px) {
      font-size: 16px !important;
    }
    
    /* ไม่ใช้ background-image แล้ว ใช้ SVG icon แทน */
    background-color: #ffffff !important;
    background: #ffffff !important;
    
    /* เมื่อไม่มีค่า ให้ซ่อน native date display เพื่อแสดง placeholder */
    &:not([value]):not(:focus),
    &[value=""]:not(:focus) {
      &::-webkit-datetime-edit {
        color: transparent !important;
        -webkit-text-fill-color: transparent !important;
      }
      
      &::-webkit-datetime-edit-fields-wrapper {
        color: transparent !important;
        -webkit-text-fill-color: transparent !important;
      }
      
      &::-webkit-datetime-edit-text,
      &::-webkit-datetime-edit-month-field,
      &::-webkit-datetime-edit-day-field,
      &::-webkit-datetime-edit-year-field {
        color: transparent !important;
        -webkit-text-fill-color: transparent !important;
      }
    }
    
    @media (prefers-color-scheme: dark) {
      background-color: #ffffff !important;
      background: #ffffff !important;
      color: #111827 !important;
      -webkit-text-fill-color: #111827 !important;
      color-scheme: light !important;
    }
  }

  /* ซ่อน native calendar icon บน webkit browsers */
  &[type="date"]::-webkit-calendar-picker-indicator {
    position: absolute;
    right: 0;
    top: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }

  /* ซ่อน native date picker icon บน Firefox */
  &[type="date"]::-moz-calendar-picker-indicator {
    opacity: 0;
  }

  /* iOS Safari specific - override blue accent color */
  &[type="date"]::-webkit-datetime-edit {
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;
    padding: 0;
  }

  &[type="date"]::-webkit-datetime-edit-fields-wrapper {
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;
    padding: 0;
  }

  &[type="date"]::-webkit-datetime-edit-text,
  &[type="date"]::-webkit-datetime-edit-month-field,
  &[type="date"]::-webkit-datetime-edit-day-field,
  &[type="date"]::-webkit-datetime-edit-year-field {
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;
    padding: 0 2px;
  }

  /* iOS Safari - reset inner padding and appearance */
  &[type="date"]::-webkit-date-and-time-value {
    text-align: left;
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;
  }

  &[type="date"]:disabled {
    background-color: #f3f4f6 !important;
    background: #f3f4f6 !important;
    color: #6b7280 !important;
    -webkit-text-fill-color: #6b7280 !important;
  }
`;

const StyledTextarea = styled.textarea`
  --border-color: ${({ $invalid }) => ($invalid ? "#fca5a5" : "#e5e7eb")};
  ${sharedInputStyles}
  min-height: 120px;
  resize: vertical;
  
  /* ป้องกันการซูมอัตโนมัติเมื่อกด textarea บนมือถือ */
  @media (max-width: 768px) {
    font-size: 16px !important;
  }
`;

const StyledSelect = styled.select`
  --border-color: ${({ $invalid }) => ($invalid ? "#fca5a5" : "#e5e7eb")};
  ${sharedInputStyles}
  max-height: 48px;
  padding-right: 48px;
  appearance: none;
  background-image: none;
  
  /* ป้องกันการซูมอัตโนมัติเมื่อกด select บนมือถือ */
  @media (max-width: 768px) {
    font-size: 16px !important;
  }
`;

export default React.memo(AppInput);
