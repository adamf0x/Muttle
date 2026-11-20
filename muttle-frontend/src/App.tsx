import './App.css'
import { Outlet } from 'react-router'
import NavBar from './components/Navbar/NavBar';
import { createTheme, ThemeProvider } from '@mui/material';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

function App() {
  const appTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#272727',
    },
    secondary: {
      main: '#2B50AA',
    },
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
        disableRipple: true,
        color: "inherit",
        variant: "contained"
      },
    },
    MuiSvgIcon: {
      styleOverrides: {
        fontSizeMedium: {
          width: "2rem",
          height: "2rem",
          color: "white",
          paddingInline: "1rem",
          paddingBlock: "0.5rem"
        }
      }
    },
  }
})

const queryClient = new QueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={appTheme}>
          <NavBar/>
            <Outlet/>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
 
export default App
