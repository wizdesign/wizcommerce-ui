import "@wizdesign/fonts/fonts.css";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { styled } from "@mui/material/styles";
import {
  WizIcon,
  WizThemeProvider,
  color,
  space,
  textStyle,
  useDensity,
  type ColorMode,
} from "@wizcommerce/ui";

// Phase 1 placeholder: proves the published package, theme, density and icons work in an app.
// Real screens arrive once the atoms are built.
const Shell = styled("main")(({ theme }) => ({
  padding: space(theme, "desktop", "page/margin"),
  color: color(theme, "text/primary"),
}));
const Title = styled("h1")(({ theme }) => ({
  ...textStyle(theme, "Display/SM/Regular"),
  margin: 0,
}));
const Body = styled("p")(({ theme }) => ({
  ...textStyle(theme, "Text/MD/Regular"),
  color: color(theme, "text/secondary"),
  display: "flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/sm"),
}));

function Content({ mode, onToggle }: { mode: ColorMode; onToggle: () => void }) {
  const density = useDensity();
  return (
    <Shell>
      <Title>WizCommerce UI</Title>
      <Body>
        <WizIcon name="check" /> Theme {mode}, density {density}.{" "}
        <button type="button" onClick={onToggle}>
          Switch to {mode === "light" ? "dark" : "light"}
        </button>
      </Body>
    </Shell>
  );
}

function App() {
  const [mode, setMode] = useState<ColorMode>("light");
  return (
    <WizThemeProvider mode={mode}>
      <Content mode={mode} onToggle={() => setMode(mode === "light" ? "dark" : "light")} />
    </WizThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
