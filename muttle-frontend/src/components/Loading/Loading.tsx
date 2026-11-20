import { CircularProgress, Container, Typography } from "@mui/material";

export default function Loading() {
    return (
        <Container sx={{
            width: "90vw",
            height: "90vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            rowGap: "20px"
        }}>
            <CircularProgress color="secondary"/>
            <Typography>Loading...</Typography>
        </Container>
    )
}
