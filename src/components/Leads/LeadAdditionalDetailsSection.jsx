import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  Collapse,
  Autocomplete,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  useLazyGetEquipmentTypesQuery,
  useLazyGetManufacturersQuery,
  useLazyGetEquipmentModelsQuery,
} from '../../store/api';
import { extractList } from '../../utils/response';
import LeadAttachmentsUpload from './LeadAttachmentsUpload';

/** Match CreateLead.jsx view-mode field styling */
const viewModeTitleStyle = {
  color: 'text.secondary',
  fontWeight: 600,
  mb: 1,
};

const viewModeFieldStyle = {
  p: 1.5,
  border: '1px solid',
  borderColor: 'grey.300',
  borderRadius: 1,
  minHeight: '40px',
  display: 'flex',
  alignItems: 'center',
  backgroundColor: 'grey.50',
  color: 'text.primary',
};

const viewModeTextAreaStyle = {
  ...viewModeFieldStyle,
  minHeight: '80px',
  alignItems: 'flex-start',
};

const textFieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 1,
  },
};

export default function LeadAdditionalDetailsSection({
  formData,
  setFormData,
  disabled = false,
  isViewMode = false,
  leadId = null,
  attachmentsHydrateToken = 0,
}) {
  const [fetchEquipmentTypes] = useLazyGetEquipmentTypesQuery();
  const [fetchManufacturers] = useLazyGetManufacturersQuery();
  const [fetchEquipmentModels] = useLazyGetEquipmentModelsQuery();
  const [open, setOpen] = useState(false);
  const lookupsLoaded = useRef(false);

  const [equipmentTypeOptions, setEquipmentTypeOptions] = useState([]);
  const [manufacturerOptions, setManufacturerOptions] = useState([]);
  const [equipmentModelOptions, setEquipmentModelOptions] = useState([]);
  const [loadingLookups, setLoadingLookups] = useState(false);

  const patch = (updates) => setFormData((prev) => ({ ...prev, ...updates }));

  useEffect(() => {
    if (!open || lookupsLoaded.current) return;
    lookupsLoaded.current = true;
    setLoadingLookups(true);
    Promise.all([fetchEquipmentTypes().unwrap(), fetchManufacturers().unwrap()])
      .then(([typesRes, manRes]) => {
        const types = extractList(typesRes);
        const mans = extractList(manRes);
        setEquipmentTypeOptions(
          Array.isArray(types) ? types.map((item) => ({ id: item?.id, name: item?.name })) : []
        );
        setManufacturerOptions(
          Array.isArray(mans) ? mans.map((item) => ({ id: item?.id, name: item?.name })) : []
        );
      })
      .catch(() => {})
      .finally(() => setLoadingLookups(false));
  }, [open, fetchEquipmentTypes, fetchManufacturers]);

  useEffect(() => {
    const tid = formData.equipment_type_id;
    const mid = formData.manufacturer_id;
    if (!tid || !mid) {
      setEquipmentModelOptions([]);
      return;
    }
    let cancelled = false;
    setLoadingLookups(true);
    fetchEquipmentModels({ equipment_type_id: tid, manufacturer_id: mid })
      .unwrap()
      .then((res) => {
        if (cancelled) return;
        const list = extractList(res);
        setEquipmentModelOptions(
          Array.isArray(list) ? list.map((item) => ({ id: item?.id, name: item?.name })) : []
        );
      })
      .catch(() => setEquipmentModelOptions([]))
      .finally(() => {
        if (!cancelled) setLoadingLookups(false);
      });
    return () => {
      cancelled = true;
    };
  }, [formData.equipment_type_id, formData.manufacturer_id, fetchEquipmentModels]);

  const selectedType = equipmentTypeOptions.find((o) => o.id === formData.equipment_type_id) || null;
  const selectedMan = manufacturerOptions.find((o) => o.id === formData.manufacturer_id) || null;
  const selectedModel = equipmentModelOptions.find((o) => o.id === formData.equipment_model_id) || null;

  const viewValue = (key, multiline = false) => {
    const v = formData[key];
    const text =
      v !== undefined && v !== null && v !== '' ? String(v) : 'N/A';
    return (
      <Typography variant="body1" sx={multiline ? viewModeTextAreaStyle : viewModeFieldStyle}>
        {text}
      </Typography>
    );
  };

  const editTextField = (key, label, opts = {}) => {
    const { multiline = false, type = 'text', placeholder = '', minRows = 3 } = opts;
    return (
      <TextField
        fullWidth
        label={label}
        placeholder={placeholder}
        type={type}
        value={formData[key] ?? ''}
        onChange={(e) => patch({ [key]: e.target.value })}
        disabled={disabled}
        multiline={multiline}
        rows={multiline ? minRows : undefined}
        InputLabelProps={type === 'date' ? { shrink: true } : undefined}
        sx={textFieldSx}
      />
    );
  };

  const editNumberField = (key, label, placeholder = '') => (
    <TextField
      fullWidth
      label={label}
      placeholder={placeholder}
      type="number"
      value={formData[key] ?? ''}
      onChange={(e) => patch({ [key]: e.target.value })}
      disabled={disabled}
      inputProps={{ min: 0 }}
      sx={textFieldSx}
    />
  );

  /** Must be a direct child of Grid container — bare TextFields break the 12-column layout */
  const editNumberInGrid = (key, label, placeholder) => (
    <Grid item xs={12} md={6} sx={{ alignSelf: 'flex-start' }}>
      {editNumberField(key, label, placeholder)}
    </Grid>
  );

  const viewLabeled = (label, key, multiline = false) => (
    <Grid item xs={12} md={6}>
      <Typography variant="subtitle1" sx={viewModeTitleStyle}>
        {label}
      </Typography>
      {viewValue(key, multiline)}
    </Grid>
  );

  const editLabeled = (label, key, opts = {}) => (
    <Grid item xs={12} md={6} sx={{ alignSelf: 'flex-start' }}>
      {editTextField(key, label, opts)}
    </Grid>
  );

  const body = (
    <Grid container spacing={3}>
      {isViewMode ? (
        <>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              Submission date
            </Typography>
            <Typography variant="body1" sx={viewModeFieldStyle}>
              {formData.submission_date
                ? (() => {
                    try {
                      return new Date(formData.submission_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      });
                    } catch {
                      return String(formData.submission_date);
                    }
                  })()
                : 'N/A'}
            </Typography>
          </Grid>
          {viewLabeled('Legal business name', 'legal_business_name')}
          {viewLabeled('DB name', 'db_name')}
          {viewLabeled('Federal tax ID', 'federal_tax_id')}
          {viewLabeled('Business years', 'business_years')}
          {viewLabeled('Business months', 'business_months')}
          {viewLabeled('Business category', 'business_category')}
          {viewLabeled('Monthly volume', 'monthly_volume')}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              Equipment type
            </Typography>
            <Typography variant="body1" sx={viewModeFieldStyle}>
              {selectedType?.name || 'N/A'}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              Manufacturer
            </Typography>
            <Typography variant="body1" sx={viewModeFieldStyle}>
              {selectedMan?.name || 'N/A'}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              Equipment model
            </Typography>
            <Typography variant="body1" sx={viewModeFieldStyle}>
              {selectedModel?.name || 'N/A'}
            </Typography>
          </Grid>
          {viewLabeled('Personal phone', 'personal_phone')}
          {viewLabeled('Legal business phone', 'legal_business_phone')}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              Legal business address
            </Typography>
            {viewValue('legal_business_address', true)}
          </Grid>
          {viewLabeled('Legal business email', 'legal_business_email')}
          {viewLabeled('Monthly lease', 'monthly_lease')}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              Is bundled
            </Typography>
            <Typography variant="body1" sx={viewModeFieldStyle}>
              {formData.is_bundled ? 'Yes' : 'No'}
            </Typography>
          </Grid>
          {viewLabeled('Processing offered', 'processing_offered')}
          {viewLabeled('Avg month sales', 'avg_month_sales')}
          {viewLabeled('Highest ticket', 'highest_ticket')}
          {viewLabeled('Bank name', 'bank_name')}
          {viewLabeled('Routing number', 'routing_number')}
          {viewLabeled('Account number', 'account_number')}
          {viewLabeled('FNS number for EBT', 'fns_number_for_ebt')}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              DBA address
            </Typography>
            {viewValue('dba_address', true)}
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={viewModeTitleStyle}>
              Additional note
            </Typography>
            {viewValue('additional_note', true)}
          </Grid>
          <Grid item xs={12}>
            <LeadAttachmentsUpload
              readOnly
              initialAttachments={formData.attachments}
            />
          </Grid>
        </>
      ) : (
        <>
          {editLabeled('Submission date', 'submission_date', { type: 'date' })}
          {editLabeled('Legal business name', 'legal_business_name', {
            placeholder: 'Enter legal business name',
          })}
          {editLabeled('DB name', 'db_name', { placeholder: 'Enter DB name' })}
          {editLabeled('Federal tax ID', 'federal_tax_id', { placeholder: 'Enter federal tax ID / EIN' })}
          {editNumberInGrid('business_years', 'Business years', 'Years in business')}
          {editNumberInGrid('business_months', 'Business months', 'Months in business')}
          {editLabeled('Business category', 'business_category', { placeholder: 'e.g. Retail, Restaurant' })}
          {editLabeled('Monthly volume', 'monthly_volume', { placeholder: 'e.g. $50,000' })}
          <Grid item xs={12} md={6}>
            <Autocomplete
              options={equipmentTypeOptions}
              getOptionLabel={(o) => o.name || ''}
              isOptionEqualToValue={(a, b) => a?.id === b?.id}
              value={selectedType}
              loading={loadingLookups}
              onChange={(_, v) =>
                patch({
                  equipment_type_id: v?.id || '',
                  manufacturer_id: '',
                  equipment_model_id: '',
                })
              }
              disabled={disabled}
              renderInput={(params) => (
                <TextField {...params} label="Equipment type" placeholder="Select type" fullWidth sx={textFieldSx} />
              )}
            />
          </Grid>
          <Grid item xs={12} md={6} sx={{ alignSelf: 'flex-start' }}>
            <Autocomplete
              options={manufacturerOptions}
              getOptionLabel={(o) => o.name || ''}
              isOptionEqualToValue={(a, b) => a?.id === b?.id}
              value={selectedMan}
              onChange={(_, v) =>
                patch({
                  manufacturer_id: v?.id || '',
                  equipment_model_id: '',
                })
              }
              disabled={disabled}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Manufacturer"
                  placeholder="Select manufacturer"
                  fullWidth
                  sx={textFieldSx}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} md={6} sx={{ alignSelf: 'flex-start' }}>
            <Autocomplete
              options={equipmentModelOptions}
              getOptionLabel={(o) => o.name || ''}
              isOptionEqualToValue={(a, b) => a?.id === b?.id}
              value={selectedModel}
              onChange={(_, v) => patch({ equipment_model_id: v?.id || '' })}
              disabled={disabled || !formData.equipment_type_id || !formData.manufacturer_id}
              loading={loadingLookups}
              renderInput={(params) => (
                <TextField {...params} label="Equipment model" placeholder="Select model" fullWidth sx={textFieldSx} />
              )}
            />
          </Grid>
          {editLabeled('Personal phone', 'personal_phone', { placeholder: 'Personal phone number' })}
          {editLabeled('Legal business phone', 'legal_business_phone', { placeholder: 'Legal business phone' })}
          <Grid item xs={12} md={6} sx={{ alignSelf: 'flex-start' }}>
            <TextField
              fullWidth
              label="Legal business address"
              placeholder="Enter legal business address"
              value={formData.legal_business_address ?? ''}
              onChange={(e) => patch({ legal_business_address: e.target.value })}
              disabled={disabled}
              multiline
              rows={3}
              sx={textFieldSx}
            />
          </Grid>
          {editLabeled('Legal business email', 'legal_business_email', {
            type: 'email',
            placeholder: 'name@example.com',
          })}
          {editLabeled('Monthly lease', 'monthly_lease', { placeholder: 'Monthly lease amount' })}
          <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center', pt: { xs: 0, md: 2 } }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={!!formData.is_bundled}
                  onChange={(e) => patch({ is_bundled: e.target.checked })}
                  disabled={disabled}
                  color="primary"
                />
              }
              label="Is bundled"
              sx={{ m: 0 }}
            />
          </Grid>
          {editLabeled('Processing offered', 'processing_offered', { placeholder: 'Processing offered' })}
          {editNumberInGrid('avg_month_sales', 'Avg month sales', 'Average monthly sales')}
          {editLabeled('Highest ticket', 'highest_ticket', { placeholder: 'Highest ticket amount' })}
          {editLabeled('Bank name', 'bank_name', { placeholder: 'Bank name' })}
          {editLabeled('Routing number', 'routing_number', { placeholder: '9-digit routing number' })}
          {editLabeled('Account number', 'account_number', { placeholder: 'Account number' })}
          <Grid item xs={12} md={6} sx={{ alignSelf: 'flex-start' }}>
            <TextField
              fullWidth
              label="FNS number for EBT"
              placeholder="FNS number for EBT"
              value={formData.fns_number_for_ebt ?? ''}
              onChange={(e) => patch({ fns_number_for_ebt: e.target.value })}
              disabled={disabled}
              sx={textFieldSx}
            />
          </Grid>
          <Grid item xs={12} md={6} sx={{ alignSelf: 'flex-start' }}>
            <TextField
              fullWidth
              label="DBA address"
              placeholder="Enter DBA address"
              value={formData.dba_address ?? ''}
              onChange={(e) => patch({ dba_address: e.target.value })}
              disabled={disabled}
              multiline
              rows={3}
              sx={textFieldSx}
            />
          </Grid>
          <Grid item xs={12} sx={{ alignSelf: 'flex-start' }}>
            <TextField
              fullWidth
              label="Additional note"
              placeholder="Additional notes"
              value={formData.additional_note ?? ''}
              onChange={(e) => patch({ additional_note: e.target.value })}
              disabled={disabled}
              multiline
              rows={3}
              sx={textFieldSx}
            />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle1" sx={{ color: 'text.secondary', fontWeight: 600, mb: 1 }}>
              Attachments
            </Typography>
            <LeadAttachmentsUpload
              leadId={leadId}
              disabled={disabled}
              attachmentIds={formData.attachment_ids || []}
              onAttachmentIdsChange={(ids) => patch({ attachment_ids: ids })}
              hydrateToken={attachmentsHydrateToken}
              initialAttachments={formData.attachments}
            />
          </Grid>
        </>
      )}
    </Grid>
  );

  if (isViewMode) {
    const hasAny =
      [
        'submission_date',
        'legal_business_name',
        'db_name',
        'federal_tax_id',
        'equipment_type_id',
        'manufacturer_id',
        'equipment_model_id',
        'personal_phone',
        'legal_business_phone',
        'legal_business_address',
        'legal_business_email',
        'monthly_lease',
        'processing_offered',
        'monthly_volume',
        'avg_month_sales',
        'highest_ticket',
        'bank_name',
        'routing_number',
        'account_number',
        'fns_number_for_ebt',
        'dba_address',
        'additional_note',
      ].some((k) => formData[k] !== undefined && formData[k] !== '' && formData[k] !== null) ||
      formData.is_bundled ||
      (Array.isArray(formData.attachments) && formData.attachments.length > 0) ||
      (Array.isArray(formData.attachment_ids) && formData.attachment_ids.length > 0);

    if (!hasAny) return null;

    return (
      <Box sx={{ mt: 1 }}>
        <Typography
          variant="h6"
          sx={{
            color: 'blue.600',
            fontWeight: 600,
            mb: 2,
            pb: 1,
            borderBottom: '1px solid',
            borderColor: 'grey.200',
          }}
        >
          Additional details
        </Typography>
        {body}
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 1 }}>
      <Button
        type="button"
        variant="outlined"
        onClick={() => setOpen(!open)}
        disabled={disabled}
        sx={{
          mb: 2,
          px: 2,
          py: 1,
          borderColor: 'blue.600',
          color: 'blue.600',
          fontWeight: 600,
          '&:hover': {
            borderColor: 'blue.700',
            bgcolor: 'rgba(21, 74, 138, 0.04)',
          },
        }}
      >
        {open ? 'Hide additional details' : 'Additional details'}
      </Button>
      <Collapse in={open}>
        <Box
          sx={{
            pt: 3,
            pb: 1,
            borderTop: '1px solid',
            borderColor: 'grey.200',
          }}
        >
          {body}
        </Box>
      </Collapse>
    </Box>
  );
}
