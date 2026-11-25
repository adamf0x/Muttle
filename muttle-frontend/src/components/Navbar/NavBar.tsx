import { Link } from "react-router";
import navbar from './navbar.module.scss';
import LoginIcon from '@mui/icons-material/Login';
import HelpIcon from '@mui/icons-material/Help';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { Box, Button, Dialog } from "@mui/material";
import SignIn from "../Sign-In";
import Help from "../Help";
import { useState } from "react";
import { useRouteLoaderData } from "react-router";
import type { User } from "../../utils/types";

export default function NavBar() {  
    const [openSignIn, setOpenSignIn] = useState<boolean>(false);
    const [openHelp, setOpenHelp] = useState<boolean>(false)
    const handleCloseSignIn = () => setOpenSignIn(false);
    const handleOpenSignIn = () => setOpenSignIn(true);
    const handleCloseHelp = () => setOpenHelp(false);
    const handleOpenHelp = () => setOpenHelp(true);

    const { user, token} = useRouteLoaderData("root");

    return (
        <>
            <nav className={navbar.navbar}>
                <Box className={navbar.navContainerOuter}>
                    <Link to={{ pathname: "/" }} className={navbar.navLogo}>Muttle</Link>
                    <Box className={navbar.navLinks}>
                        { (!user || !token) ? 
                            <Button sx={{"background": "none", "padding": "unset", "verticalAlign": "unset", "paddingBlock" :"none", ":hover": "pointer"}} onClick={() => {handleOpenSignIn()}}><LoginIcon className={navbar.navLink}/></Button> : 
                            <Link className={navbar.navLink} to="/account"><AccountCircleIcon className={navbar.navLink}/></Link>
                        }
                        {
                            (user && (user as User).role === "admin") && <Link className={navbar.navLink} to="/admin"><AdminPanelSettingsIcon className={navbar.navLink}/></Link>
                        }
                        <Button sx={{"background": "none", "padding": "unset", "verticalAlign": "unset", "paddingBlock" :"none", ":hover": "pointer"}} onClick={() => {handleOpenHelp()}}><HelpIcon className={navbar.navLink}/></Button>
                    </Box>
                </Box>
            </nav>
            <Dialog
                open={openSignIn}
                onClose={handleCloseSignIn}>
                <SignIn/>
            </Dialog>
            <Dialog
                open={openHelp}
                onClose={handleCloseHelp}>
                <Help/>
            </Dialog>
        </>
    );
}