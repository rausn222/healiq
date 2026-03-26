import GeographyDepot, { GeographyDepotParams } from "./geography_depot";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  Chip
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

interface PricingProps {
    selectedGeo: any;
    selectedDepots: any;
    toggleArrayItem: any;
    pricingData: any;
};


export default function PricingData(props: PricingProps) {
  const { price, startDate, endDate } = props.pricingData;

  return (
    <Accordion
      sx={{
        mt: 2,
        borderRadius: 2,
        boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
        "&:before": { display: "none" }, // remove default divider
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          px: 3,
          py: 2,
          "& .MuiAccordionSummary-content": {
            alignItems: "center",
            gap: 2,
          },
        }}
      >
        <Box flex={1}>
          <Typography variant="h6" fontWeight={600}>
            ₹ {price}
            <Chip
              label={`Start: ${startDate}`}
              className="ml-8"
              size="small"
              color="primary"
              variant="outlined"
            />
            <Chip
              label={`End: ${endDate}`}
              className="ml-8"
              size="small"
              color="secondary"
              variant="outlined"
            />
          </Typography>
        </Box>
      </AccordionSummary>

      <AccordionDetails
        sx={{
          px: 3,
          py: 2,
          backgroundColor: "#fafafa",
          borderTop: "1px solid #eee",
        }}
      >
        <GeographyDepot
          selectedGeo={props.selectedGeo}
          selectedDepots={props.selectedDepots}
          toggleArrayItem={props.toggleArrayItem}
        />
      </AccordionDetails>
    </Accordion>
  );
}