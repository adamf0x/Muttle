import { Box, Button, Typography } from "@mui/material"
import { type Dispatch, type SetStateAction } from "react"
import homemenu from "./homemenu.module.scss"


export default function HomeMenu ({ setShowButtons, setGameMode } : { setShowButtons: Dispatch<SetStateAction<boolean>>, setGameMode: Dispatch<SetStateAction<string>> }) {
    return (
        <Box className={homemenu.homeHeaderContainer}>
            <Typography variant="h2">Muttle</Typography>
            <Button color="secondary" onClick={() => {setShowButtons(false); setGameMode("daily");}}><Typography variant="h4" color="white">Play Daily</Typography></Button>
            <Button color="secondary" onClick={() => {setShowButtons(false); setGameMode("random");}}><Typography variant="h4" color="white">Play Random</Typography></Button>
        </Box> 
    )

}