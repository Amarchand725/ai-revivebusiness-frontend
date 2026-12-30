import React from 'react';
import { Box, Typography, Switch, FormControl, FormControlLabel, Radio, RadioGroup } from '@mui/material';
import CurrencyInput from './CurrencyInput';
import FormSelect from './FormSelect';

const FeeRow = ({ 
  label, 
  value, 
  onChange, 
  type = 'currency', // 'currency', 'switch', 'select', 'radio'
  options = [],
  radioOptions = [],
  radioValue = '',
  onRadioChange = () => {},
  placeholder = "0.0000",
  width = 120
}) => {
  const renderInput = () => {
    switch (type) {
      case 'switch':
        return (
          <Switch 
            checked={value} 
            onChange={(e) => onChange(e.target.checked)} 
          />
        );
      case 'select':
        return (
          <FormSelect
            value={value}
            onChange={(e) => onChange(e.target.value)}
            options={options}
            sx={{ width }}
          />
        );
      case 'radio':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CurrencyInput
              value={value}
              onChange={onChange}
              placeholder={placeholder}
              width={width}
            />
            <FormControl size="small">
              <RadioGroup
                row
                value={radioValue}
                onChange={(e) => onRadioChange(e.target.value)}
              >
                {radioOptions.map((option) => (
                  <FormControlLabel 
                    key={option.value}
                    value={option.value} 
                    control={<Radio size="small" />} 
                    label={option.label} 
                  />
                ))}
              </RadioGroup>
            </FormControl>
          </Box>
        );
      default:
        return (
          <CurrencyInput
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            width={width}
          />
        );
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="body2">{label}</Typography>
      {renderInput()}
    </Box>
  );
};

export default FeeRow;
