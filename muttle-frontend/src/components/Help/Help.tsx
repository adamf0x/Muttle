import { Box, Container, Typography } from "@mui/material";
import help from "./help.module.scss";

export default function Help() {
    return (
        <Container className={help.textContainer}>
            <Typography variant="h4">Muttle Help</Typography>
            <Box className={help.textBody}>
                <Typography variant="h5">
                    Guess the breeds that make up a mutt.
                </Typography>
                <Typography>Click daily for todays mutt or random for a random mutt</Typography>
                <Typography>Enter a breed from the list of available breeds and submit the guess to see if you were wrong or right</Typography>
                <Typography>You have 8 attempts to guess all the breeds</Typography>
                <Typography>Your progress will be saved after each of your guesses for the daily</Typography>
                <Typography>Use the hints to help you make guesses</Typography>
                <Typography>You can sign in using your email to access account features</Typography>
            </Box>
        </Container>
    )
}                                                       