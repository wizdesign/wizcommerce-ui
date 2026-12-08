import type { Meta, StoryObj } from "@storybook/react-vite";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

/**
 * Stock MUI components inside WizThemeProvider: what an app gets from the theme alone, before
 * any Wiz component. Covers the Typography role mapping and the DialogTitle and CardHeader
 * overrides.
 */
const meta: Meta = { title: "Foundations/MUI components", parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj;

export const DialogAndCard: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24, width: 420 }}>
      <Paper elevation={3}>
        <DialogTitle>Delete 3 products?</DialogTitle>
        <DialogContent>
          <Typography>They will be removed from every catalogue.</Typography>
        </DialogContent>
        <DialogActions>
          <Button>Cancel</Button>
          <Button variant="contained">Delete</Button>
        </DialogActions>
      </Paper>
      <Card>
        <CardHeader title="Spring collection" subheader="Updated 2 hours ago" />
        <CardContent>
          <Typography variant="body2">24 products, 3 price lists</Typography>
        </CardContent>
      </Card>
    </div>
  ),
};

const VARIANTS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "subtitle1",
  "subtitle2",
  "body1",
  "body2",
  "button",
  "caption",
  "overline",
] as const;

export const TypographyVariants: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 8 }}>
      {VARIANTS.map((v) => (
        <Typography key={v} variant={v}>
          {v}: Spring collection, 24 products
        </Typography>
      ))}
    </div>
  ),
};
