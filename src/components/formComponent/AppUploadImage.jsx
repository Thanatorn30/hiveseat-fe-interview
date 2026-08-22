import React from 'react';
import { getIn } from 'formik';
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  FormLabel as MuiFormLabel,
  Typography,
  Stack,
  IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

/**
 * AppUploadImage
 * - อัปโหลดรูปภาพ 1 ไฟล์ พร้อม preview
 * - รองรับการส่ง formik (ไม่บังคับ) และกำหนด maxSize (หน่วยเป็นไบต์)
 */

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, index);
  return `${size.toFixed(2)} ${units[index]}`;
};

const createPreviewUrl = (fileOrUrl) => {
  if (!fileOrUrl) return '';
  if (typeof fileOrUrl === 'string') return fileOrUrl;
  try {
    return URL.createObjectURL(fileOrUrl);
  } catch (e) {
    return '';
  }
};

const AppUploadImage = ({
  formik,
  lang = '',
  name,
  label,
  required = false,
  placeholder = 'เลือกรูปภาพ',
  accept = 'image/*',
  maxSize = 2 * 1024 * 1024, // 2MB by default
  disabled = false,
  descLabel,
}) => {
  const fieldName = lang ? `${lang}.${name}` : name;

  // Local states สำหรับกรณีไม่มี formik
  const [localFile, setLocalFile] = React.useState(null);
  const [localError, setLocalError] = React.useState('');
  const [localTouched, setLocalTouched] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState('');

  // อ่านค่าจาก formik ถ้ามี
  const formikValue = getIn(formik?.values, fieldName);
  const formikError = getIn(formik?.errors, fieldName);
  const formikTouched = getIn(formik?.touched, fieldName);

  const currentValue = formik ? formikValue : localFile;
  const currentError = formik ? formikError : localError;
  const currentTouched = formik ? formikTouched : localTouched;
  const invalid = Boolean(currentTouched) && Boolean(currentError);

  // สร้าง preview จากค่า (File หรือ URL)
  React.useEffect(() => {
    const url = createPreviewUrl(currentValue);
    setPreviewUrl(url);
    return () => {
      if (url && typeof currentValue !== 'string') {
        URL.revokeObjectURL(url);
      }
    };
  }, [currentValue]);

  const setValue = (file) => {
    if (formik) {
      formik.setFieldValue(fieldName, file);
      formik.setFieldTouched(fieldName, true, false);
    } else {
      setLocalFile(file);
      setLocalTouched(true);
    }
  };

  const setError = (message) => {
    if (formik) {
      formik.setFieldError(fieldName, message || undefined);
    } else {
      setLocalError(message || '');
    }
  };

  const clearFile = () => {
    setValue(null);
    setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    if (!file) return;

    if (maxSize && file.size > maxSize) {
      const message = `ขนาดไฟล์เกินกำหนด ${formatBytes(maxSize)} (ไฟล์นี้ ${formatBytes(file.size)})`;
      setError(message);
      // reset input value เพื่ออนุญาตเลือกไฟล์เดิมใหม่ได้
      e.target.value = '';
      return;
    }

    setError('');
    setValue(file);
  };

  const inputId = `${fieldName}-input-file`;

  return (
    <Box>
      <Box mb={0.5}>
        <MuiFormLabel component="legend">
          {label}
          {required ? (
            <Typography component="span" color="error" ml={0.5}>
              *
            </Typography>
          ) : null}
        </MuiFormLabel>
        {descLabel ? (
          <Typography variant="caption" color="text.secondary">
            {descLabel}
          </Typography>
        ) : null}
      </Box>

      <FormControl fullWidth error={invalid} disabled={disabled}>
        <input
          id={inputId}
          type="file"
          accept={accept}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <Stack direction="row" spacing={1} alignItems="center">
          <label htmlFor={inputId}>
            <Button component="span" variant="contained" disabled={disabled}>
              {placeholder}
            </Button>
          </label>
          {currentValue ? (
            <IconButton aria-label="remove" onClick={clearFile} disabled={disabled}>
              <DeleteIcon />
            </IconButton>
          ) : null}
          {maxSize ? (
            <Typography variant="caption" color="text.secondary">
              สูงสุด {formatBytes(maxSize)}
            </Typography>
          ) : null}
        </Stack>

        {previewUrl ? (
          <Box mt={1}>
            <Box
              component="img"
              src={previewUrl}
              alt="preview"
              sx={{
                width: 180,
                height: 180,
                objectFit: 'cover',
                borderRadius: 1,
                border: '1px solid rgba(0,0,0,0.12)',
              }}
            />
          </Box>
        ) : null}

        {invalid ? <FormHelperText>{String(currentError)}</FormHelperText> : null}
      </FormControl>
    </Box>
  );
};

export default AppUploadImage;


