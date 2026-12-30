import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import PageLayout from '../../components/layout/PageLayout';
import {
  useGetDailySummaryByIdQuery,
  useUpdateDailySummaryMutation,
} from '../../store/api';
import { getValidationErrorDetails } from '../../utils/errorHandler';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router-dom';
import { DAILY_SUMMARY_LIST_PATH } from '../../navigations/path';

/** Parse "HH:MM" or "H:MM" to { hours, minutes } */
const parseCallDuration = (value) => {
  if (!value || typeof value !== 'string') return { hours: 0, minutes: 0 };
  const parts = value.trim().split(':');
  const hours = Math.min(24, Math.max(0, parseInt(parts[0], 10) || 0));
  const minutes = Math.min(59, Math.max(0, parseInt(parts[1], 10) || 0));
  return { hours, minutes };
};

const EditDailySummary = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const assignNumberOptions = [];
  const loadingOptions = false;
  const today = new Date().toISOString().slice(0, 10);
  const [formData, setFormData] = useState({
    no_of_dials: '',
    answered_calls: '',
    call_duration_hours: 0,
    call_duration_minutes: 0,
    interested_leads: '',
    date: today,
    assigned_number_id: '',
  });
  const [errors, setErrors] = useState({});
  const [hydrated, setHydrated] = useState(false);

  const {
    data: summaryData,
    isLoading: loading,
    isError,
    error,
  } = useGetDailySummaryByIdQuery(id, { skip: !id });
  const [updateDailySummary, { isLoading: submitting }] = useUpdateDailySummaryMutation();

  useEffect(() => {
    if (isError) {
      toast.error(error?.data?.message || 'Failed to load daily summary');
      navigate(DAILY_SUMMARY_LIST_PATH);
    }
  }, [isError, error, navigate]);

  useEffect(() => {
    if (!summaryData || hydrated) return;
    const item = summaryData?.data ?? summaryData ?? {};
    const reportDate = item.report_date ?? item.date ?? item.created_at ?? today;
    const dateStr = typeof reportDate === 'string' ? reportDate.slice(0, 10) : today;
    const { hours, minutes } = parseCallDuration(item.call_duration ?? '');
    setFormData({
      no_of_dials: item.no_of_dials ?? item.noOfDials ?? '',
      answered_calls: item.answered_calls ?? item.answeredCalls ?? '',
      call_duration_hours: hours,
      call_duration_minutes: minutes,
      interested_leads: item.interested_leads ?? item.interestedLeads ?? '',
      date: dateStr,
      assigned_number_id: item.dialed_from_assigned_number_id ?? item.assigned_number_id ?? item.dialed_from_assigned_number ?? '',
    });
    setHydrated(true);
  }, [summaryData, hydrated, today]);

  const handleChange = (field) => (e) => {
    let value = e.target.value;
    if (field === 'call_duration_hours' || field === 'call_duration_minutes') {
      value = parseInt(value, 10);
      if (Number.isNaN(value)) value = field === 'call_duration_minutes' ? 0 : 0;
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (formData.no_of_dials === '' && formData.no_of_dials !== 0) next.no_of_dials = 'Required';
    if (formData.answered_calls === '' && formData.answered_calls !== 0) next.answered_calls = 'Required';
    if (formData.interested_leads === '' && formData.interested_leads !== 0) next.interested_leads = 'Required';
    if (!formData.date?.trim()) next.date = 'Required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildCallDuration = () => {
    const h = Number(formData.call_duration_hours) || 0;
    const m = Number(formData.call_duration_minutes) || 0;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const payload = {
        no_of_dials: String(Number(formData.no_of_dials) || 0),
        answered_calls: String(Number(formData.answered_calls) || 0),
        call_duration: buildCallDuration(),
        interested_leads: String(Number(formData.interested_leads) || 0),
        report_date: formData.date,
      };
      if (formData.assigned_number_id) payload.dialed_from_assigned_number_id = formData.assigned_number_id;
      await updateDailySummary({ id, data: payload }).unwrap();
      toast.success('Daily summary updated.');
      navigate(DAILY_SUMMARY_LIST_PATH);
    } catch (err) {
      const { message, errors: serverErrors } = getValidationErrorDetails(err);
      toast.error(message || 'Failed to update daily summary');
      if (Object.keys(serverErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...serverErrors }));
      }
    }
  };

  if (loading || !hydrated) {
    return (
      <PageLayout>
        <Container maxWidth="md" sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Container>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h5" fontWeight={600} color="text.primary">
            Edit Daily Summary
          </Typography>
        </Box>

        <Card variant="outlined" sx={{ boxShadow: 1 }}>
          <CardContent sx={{ p: 3 }}>
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="No. of Dials"
                    type="number"
                    value={formData.no_of_dials}
                    onChange={handleChange('no_of_dials')}
                    error={!!errors.no_of_dials}
                    helperText={errors.no_of_dials}
                    inputProps={{ min: 0 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Answered Calls"
                    type="number"
                    value={formData.answered_calls}
                    onChange={handleChange('answered_calls')}
                    error={!!errors.answered_calls}
                    helperText={errors.answered_calls}
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'stretch' }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Hours</InputLabel>
                      <Select
                        value={formData.call_duration_hours}
                        label="Hours"
                        onChange={handleChange('call_duration_hours')}
                      >
                        {Array.from({ length: 25 }, (_, i) => (
                          <MenuItem key={i} value={i}>{i}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <FormControl fullWidth size="small">
                      <InputLabel>Minutes</InputLabel>
                      <Select
                        value={formData.call_duration_minutes}
                        label="Minutes"
                        onChange={handleChange('call_duration_minutes')}
                      >
                        {Array.from({ length: 60 }, (_, i) => (
                          <MenuItem key={i} value={i}>{i}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Interested Leads (> 1 Mint)"
                    type="number"
                    value={formData.interested_leads}
                    onChange={handleChange('interested_leads')}
                    error={!!errors.interested_leads}
                    helperText={errors.interested_leads}
                    inputProps={{ min: 0 }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Date"
                    type="date"
                    value={formData.date}
                    onChange={handleChange('date')}
                    error={!!errors.date}
                    helperText={errors.date}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ max: today }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small" disabled={loadingOptions}>
                    <InputLabel>Dial From / Assign Number</InputLabel>
                    <Select
                      value={formData.assigned_number_id}
                      onChange={handleChange('assigned_number_id')}
                      label="Dial From / Assign Number"
                    >
                      <MenuItem value="">Select number</MenuItem>
                      {assignNumberOptions.map((opt) => (
                        <MenuItem key={opt.id} value={opt.id}>
                          {opt.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sx={{ pt: 1 }}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button variant="outlined" onClick={() => navigate(DAILY_SUMMARY_LIST_PATH)} disabled={submitting}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="contained" disabled={submitting}>
                      {submitting ? <CircularProgress size={24} /> : 'Update'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Container>
    </PageLayout>
  );
};

export default EditDailySummary;
