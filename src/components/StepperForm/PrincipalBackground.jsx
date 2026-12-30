import React, { useEffect, useState } from "react";
import { Box, Typography, FormControlLabel, Switch } from "@mui/material";
import FormSelect from "./FormSelect.jsx";
import SimpleInput from "../Input/SimpleInput.jsx";
import { useLazyGetBankruptTypesQuery } from '../../store/api';
import { extractList } from '../../utils/response';

const PrincipalBackground = () => {
  const [fetchBankruptTypes] = useLazyGetBankruptTypesQuery();
  const [terminatedFromBankcards, setTerminatedFromBankcards] = useState(false);

  const [bankruptcyOptions, setBankruptcyOptions] = useState([]);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    bankrupt: "",
    bankruptDate: "",
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };
  useEffect(() => {
    const loadBankrupt = async () => {
      try {
        const response = await fetchBankruptTypes().unwrap();
        const data = response?.data ?? response;
        const list = extractList(data);
        if (list.length > 0) {
          // Map the data to the required format
          const formattedData = list.map((item) => ({
            value: item?.id,
            label: item?.name,
          }));
          setBankruptcyOptions(formattedData);
        }
      } catch (error) {
        console.error("Error fetching bankrupt types:", error);
      }
    };
    loadBankrupt();
  }, [fetchBankruptTypes]);

  return (
    <Box sx={{ display: "none", flexDirection: "column", gap: 4 }}>
      {/* Bankruptcy Question */}
      <Box>
        <Typography variant="body1" sx={{ mb: 2, fontWeight: 600 }}>
          Have Merchant or Owners / Principals Ever Filed for Bankruptcy?
        </Typography>
        <Box sx={{ display: "flex", gap: 2, alignItems: "flex-end" }}>
          <Box sx={{ flex: 1 }}>
            <FormSelect
              label="Bankruptcy Type"
              name="dba_owners[bankrupt]"
              value={formData.bankruptcyType}
              onChange={(e) => setBankruptcyOptions(e.target.value)}
              options={bankruptcyOptions}
              placeholder="Select an option"
              searchable={false}
            />
          </Box>
          <Box sx={{ flex: 1 }}>
            <SimpleInput
              type="date"
              name="dba_owners[bankrupt_date]"
              value={formData.bankruptDate}
              onChange={(e) =>
                handleInputChange("bankruptDate", e.target.value)
              }
              placeholder="Year of Filing"
            />
          </Box>
        </Box>
      </Box>

      {/* Termination Question */}
      <Box>
        <Typography variant="body1" sx={{ mb: 2, fontWeight: 600 }}>
          Have Merchant / Owners / Principals ever been terminated from
          accepting bankcards for this business or any other business?
        </Typography>
        <FormControlLabel
          control={
            <Switch
              name="dba_owners[owners_terminated_bankcards]"
              checked={terminatedFromBankcards}
              onChange={(e) => setTerminatedFromBankcards(e.target.checked)}
            />
          }
          label={terminatedFromBankcards ? "Yes" : "No"}
        />
      </Box>
    </Box>
  );
};

export default PrincipalBackground;
