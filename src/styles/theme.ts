import { createTheme } from "@mui/material/styles";

// Only the contact form uses MUI. Everything else is styled in globals.css.
export const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#d9825f", contrastText: "#0d0c0a" },
    error: { main: "#ff8a6b" },
    background: { default: "#0d0c0a", paper: "#151310" },
    text: { primary: "#f3ede1" },
  },
  typography: { fontFamily: "var(--font-body), sans-serif" },
});
